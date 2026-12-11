"""Build the tile pyramid for Chennai, Live into public/data/t/<level>/<tx>_<tz>.bin.

    .venv/bin/python scripts/build_tiles.py                 # everything (resumes finished units)
    .venv/bin/python scripts/build_tiles.py --levels 3,2    # only the far levels
    .venv/bin/python scripts/build_tiles.py --unit 0,-1     # one 4 km unit (level 1 + its 16 level 0 tiles)
    .venv/bin/python scripts/build_tiles.py --index         # only rewrite public/data/index.json
    .venv/bin/python scripts/build_tiles.py --landmarks     # rebuild the landmark records, then the index
    .venv/bin/python scripts/build_tiles.py --landmarks --sites kapaleeshwarar_temple,tidel_park
                                                            # then rebuild the tiles at those sites (all levels)

Inputs come from the fetch and prep scripts (raw/osm/*.parquet, raw/prep/*). Work is split into
units: one 4 km level 1 tile with its sixteen 1 km level 0 tiles, read from the parquet files once.
Finished units are recorded in raw/tiles/done/, so an interrupted build resumes where it stopped.
"""
from __future__ import annotations

import argparse
import json
import math
import multiprocessing as mp
import os
import time
from datetime import date
from pathlib import Path

import numpy as np
import shapely

from common import RAW, REPORTS, log, project, unproject, write_json
from geo import principal_angle, rect_dims
from lib_buildings import FS_NAMES
from tiles_common import LEVELS, OUT, PREP, Block, Context, line_parts, load_buildings, tile_box, tiles_over, to_local, write_tile

DONE = RAW / "tiles" / "done"
TILE_DIR = OUT / "t"

# landmarks with a hand model from Marina, Live, and how each replaces the generic buildings under it
MODELS = {
    "chepauk_stadium": dict(title="Chepauk Stadium", suppress="inside", span=430),
    "lighthouse": dict(title="Lighthouse", suppress="self", span=210),
    "lic_building": dict(title="LIC Building", suppress="self", span=230),
    "chennai_central": dict(title="Chennai Central", suppress="self", span=420),
    "nehru_stadium": dict(title="Nehru Stadium", suppress="inside", span=470),
    "fort_st_george": dict(title="Fort St George", suppress=None, span=900),
    "napier_bridge": dict(title="Napier Bridge", suppress=None),
    "high_court": dict(title="Madras High Court", suppress="self"),
    "ripon_building": dict(title="Ripon Building", suppress="self"),
    "chepauk_palace": dict(title="Chepauk Palace", suppress="self"),
    "presidency_college": dict(title="Presidency College", suppress="self"),
    "senate_house": dict(title="Senate House", suppress="self"),
    "pwd_building": dict(title="PWD Building", suppress="self"),
    "st_marys_church": dict(title="St Mary's Church", suppress="self"),
    # ---- phase 3: the 27 new models. site = the mapped outline the model stands on (when the
    # checked feature is not the right one), union = more outlines joined to it, feat = how far
    # around the site mapped parts are collected into the record (metres) and which kinds,
    # extra = parts outside that zone, supp_ids = what the model replaces when suppress="ids".
    "kapaleeshwarar_temple": dict(site="w1548155931", suppress="inside", feat=15, extra=["w24270420", "w208567688"]),
    "parthasarathy_temple": dict(site="w1080608337", suppress="inside", feat=15, extra=["w1551717158", "r5492630", "w211763576"],
                                 supp_extra=["w211763576"]),
    "vadapalani_murugan": dict(site="w27771427", suppress="inside", feat=15, extra=["w27771449"]),
    "ashtalakshmi_temple": dict(suppress="inside", feat=15),
    "santhome_basilica": dict(suppress="self", feat=35, grid=10),
    "valluvar_kottam": dict(suppress="inside", feat=10),
    "egmore_station": dict(site="w209558519", union=["w209558533", "w209558528"], suppress="self", feat=160,
                           kinds=["building", "roof", "platform", "rail", "steps", "bridge", "shrine"]),
    "government_museum": dict(suppress="inside", feat=10),
    "anna_centenary_library": dict(suppress="self", feat=60),
    "gandhi_mandapam": dict(site="w28404794", suppress="self", feat=90, grid=10, kinds=["building", "statue", "monument", "historic", "point", "park", "water"]),
    "marina_memorials": dict(union=["w31726933", "w1080616303"], suppress="inside", feat=10, grid=10, clear=0.5),
    "vivekanandar_illam": dict(suppress="inside", feat=10),
    "karl_schmidt_memorial": dict(suppress="self", feat=30, grid=4),
    "chennai_airport": dict(suppress="ids", feat=150, grid=40, grid_reach=0, clear=0.5, kinds=["terminal", "tower", "jet_bridge", "bridge", "roof", "construction", "windsock", "station", "big",
                                                           "gate", "stand", "apron", "runway"],
                            supp_ids=["w158081445", "w1061239870", "w158081441", "w1552376838", "w1061239868", "w1061239865", "w1307643884",
                                      "w31616564", "w1552376774", "w496845716", "w496845683", "w217834273"]),
    "cmbt": dict(suppress="inside", feat=20, grid=10, extra_bids=["oeec4c403", "oc13c2708", "o36e74d62", "o4d050552"]),
    "kilambakkam_terminus": dict(suppress="inside", feat=10, grid=20, grid_reach=450,
                                 extra=["w1549722639", "w1549722641", "w1549722638", "w1549722640", "w1549722643"]),
    "tidel_park": dict(suppress="inside", feat=10, grid=10, thin=0.35,
                       extra=["w23761600", "w205880582", "w1031604197", "w1031604196", "w102472719"]),
    "phoenix_marketcity": dict(suppress="self", feat=40),
    "chennai_port": dict(suppress=None, feat=60, grid=40, grid_reach=0, extra=["n7083947985"], kinds=["crane", "pier", "breakwater", "tank", "named", "lighthouse"]),
    "kamarajar_port": dict(site="w665530482", union=["w554919771"], suppress=None, feat=2600, grid=40, grid_reach=1400,
                           extra=["w661042568", "w745996603", "n14110631038", "n14110631039", "n14110631040", "n14110631041",
                                  "n14110631042", "n14110631043", "n14110631044", "n14125503838"],
                           exclude=["w593721999", "w593722001", "r8351897"],
                           kinds=["crane", "pier", "breakwater", "named_port"]),
    "shore_temple": dict(site="w370135158", suppress="self", feat=130, grid=10, clear=26, supp_bids=["o3b015d90-dae2-48"], kinds=["building", "temple", "shrine", "breakwater", "fence", "wall", "area", "statue", "historic"]),
    "pancha_rathas": dict(suppress="inside", feat=12, grid=10, supp_bids=["oecbdcee8", "o8c20d62b", "o45bad3c9", "o98d1d8ea"]),
    "arjunas_penance": dict(suppress="ids", feat=140, angle=-math.pi / 2, front=[1.0, 0.0], grid=10, clear=34,
                            supp_ids=["w596118069", "w753671961", "w597062759", "w597062769"], supp_bids=["odf938068-9685-4d", "o2bd6eb77-45ab-47"],
                            kinds=["building", "temple", "shrine", "historic", "point", "rock", "statue", "steps"]),
    "ekambareswarar_temple": dict(site="w368571847", suppress="inside", feat=30, thin=0.3),
    "kailasanathar_temple": dict(suppress="inside", feat=30),
    "varadharaja_perumal": dict(suppress="inside", feat=10, thin=0.3),
    "vedagiriswarar_temple": dict(suppress="inside", feat=15, terrain=True, grid=20, grid_reach=900, clear=0.5,
                                  clear_feats=[("w102597173", 9, 45), ("w102597179", 25, 0)],
                                  supp_bids=["o50d73b32", "o4763f742", "o879f7a48", "obf4f66e0", "ocfa1c6b1", "o23ccc2f6", "obd2dc51e", "o85c9e515"],
                                  extra=["w102597179", "w102597173", "w102597146", "w102597175", "w102597183"]),
}
# ---- phase 3, extended on 11 Nov at the owner's request: every mapped mall, the IT parks and the
# tallest towers. These are pinned by OSM id here (osm=...), not found by the phase 1 name check.
def _mall(osm, title, mode="self", **kw):
    return dict(osm=osm, title=title, suppress=mode, feat=kw.pop("feat", 40), group="mall", **kw)


def _park(osm, title, mode="inside", **kw):
    return dict(osm=osm, title=title, suppress=mode, feat=kw.pop("feat", 15), group="it", **kw)


def _store(osm, title, mode="self", **kw):
    return dict(osm=osm, title=title, suppress=mode, feat=kw.pop("feat", 30), group="store", **kw)


def _place(osm, title, group, mode="inside", **kw):
    return dict(osm=osm, title=title, suppress=mode, feat=kw.pop("feat", 15), group=group, **kw)


def _towers(osm, title, **kw):
    return dict(osm=osm, title=title, suppress="inside", feat=kw.pop("feat", 15), group="towers", **kw)


EXTRA = {
    # malls
    "express_avenue": _mall("w154030370", "Express Avenue"),
    "vr_chennai": _mall("w634144271", "VR Chennai"),
    "nexus_vijaya_mall": _mall("w355637768", "Nexus Vijaya Mall"),
    "spencer_plaza": _mall("w1128509238", "Spencer Plaza", extra=["n10320115181"]),
    "chennai_citi_centre": _mall("w29267290", "Chennai Citi Centre", "inside"),
    "ampa_skywalk": _mall("w355458015", "Ampa Skyone", "inside", union=["w393560243"]),
    "chennai_marina_mall": _mall("w1040126396", "Chennai Marina Mall"),
    "vivira_mall": _mall("w634538011", "VIVIRA Mall", "inside"),
    "grand_square": _mall("w396824231", "Grand Square"),
    "bsr_mall": _mall("w1373636316", "BSR Mall", "inside"),
    "casagrand_connect": _mall("w1544754962", "Casagrand Connect", "inside"),
    "pothys_padi": _mall("w1534023217", "Pothys, Padi", union=["w1534023218"]),
    "ispahani_centre": _mall("w28152559", "Ispahani Centre"),
    "apex_plaza": _mall("w28503859", "Apex Plaza"),
    # "Total Mall" (w477836333) is not a mall: Street View (Jan 2025) shows an old house; record dropped
    "matha_shopping_complex": _mall("w1391072850", "Matha Shopping Complex"),
    # IT parks and SEZs
    "itpc_taramani": _park("w32014471", "International Tech Park, Taramani", thin=0.35),
    "ramanujan_it_city": _park("w102580578", "Ramanujan IT City", thin=0.35),
    "rmz_millenia": _park("w131425307", "RMZ Millenia", thin=0.35),
    "stpi_taramani": _park("w132510301", "STPI Chennai"),
    "brigade_wtc": _park("w1153743743", "World Trade Center Chennai"),
    "global_infocity": _park("w132459611", "Global Infocity Park"),
    "varalakshmi_tech_park": _park("w132073133", "Varalakshmi Tech Park"),
    "chennai_one_sez": _park("w158846663", "Chennai One SEZ"),
    "asv_suntech_park": _park("w35457760", "ASV Suntech Park"),
    # Futura's Block C (2021) is mapped only as a 4 x 21 m satellite sliver; the model builds the block
    "futura_it_park": _park("w540617460", "Futura IT Park", "self", supp_bids=["o79024e22"]),
    "bagmane_viva": _park("w1544629588", "Bagmane Viva Tech Park"),
    "itpc_radial_road": _park("w1063644572", "One Radial (International Tech Park, Radial Road)"),
    "embassy_techzone": _park("w1409128291", "Embassy Splendid TechZone"),
    "brigade_tech_boulevard": _park("w1548832006", "Brigade Tech Boulevard"),
    "olympia_tech_park": _park("w1136406530", "Olympia Technology Park", "self"),
    "olympia_cyberspace": _park("w1016681321", "Olympia Cyberspace"),
    "fintech_city": _park("w1530042363", "Fintech City"),
    "jayanth_tech_park": _park("w354734431", "Jayanth Tech Park", "self"),
    "dlf_it_park": _park("w28225303", "DLF Cyber City Chennai"),
    "ambit_it_park": _park("w1558781672", "Ambit IT Park"),
    "rr_skyline": _park("w1561802703", "RR Skyline IT Park"),
    "kosmo_one": _park("w363860550", "Kosmo One IT Park", "self"),
    "voora_it_park": _park("w1558383945", "Voora IT Park", "self"),
    "karunaa_conquest": _park("w354280710", "Karunaa Conquest IT Park", "self", supp_bids=["ocd45de25-b366-4a"]),
    "tidel_park_pattabiram": _park("w1539684772", "TIDEL Park, Pattabiram"),
    "sipcot_siruseri": _park("w98358103", "SIPCOT IT Park, Siruseri", grid=40, grid_reach=0),
    "pacifica_tech_park": _park("w355088432", "Pacifica Tech Park", "self"),
    "zoho_campus": _park("w263483403", "Zoho Corporation campus", grid=20, grid_reach=0),
    "srm_tech_park": _park("w188582618", "SRM Tech Park", "self"),
    "ascendas_cybervale": _park("w247038265", "Ascendas CyberVale, Mahindra World City", grid=20, grid_reach=0),
    # the famous stores: T. Nagar's Usman Road and Ranganathan Street, and the big branches elsewhere.
    # Stores mapped only as points stand on the building footprint under the point (at=True).
    # Shreem Towers (w1127413871) next door was demolished in 2025-26: its plot is cleared with this model
    "saravana_legend": _store("w1127413858", "Saravana Stores The Legend", union=["w1127413856"], supp_extra=["w1127413871"]),
    "saravana_elite_gold": _store("w1126048197", "Saravana Stores Elite Gold"),
    "saravana_elite_diamonds": _store("w1126048196", "Saravana Stores Elite Diamonds"),
    "saravana_thanga_nagai": _store("w1126048192", "Saravana Stores Thanga Nagai Maligai"),
    "pothys_tnagar": _store("w1127416926", "Pothys, T. Nagar", union=["w1126048194"]),
    "chennai_silks_tnagar": _store("w1126048185", "The Chennai Silks, T. Nagar"),
    "kumaran_silks": _store("w1127416922", "Kumaran Silks"),
    "sri_kumaran_stores": _store("w1127416929", "Sri Kumaran Stores"),
    "rmkv_tnagar": _store("w1127413861", "RmKV, T. Nagar"),
    "lalithaa_jewellery": _store("w1127413863", "Lalithaa Jewellery, T. Nagar", union=["w1127413862"]),
    # the old Kalyan showroom reopened as Akshaya Thanga Maligai on 21 Aug 2026 (Deccan Chronicle)
    "kalyan_jewellers_tnagar": _store("w1551301318", "Akshaya Thanga Maligai, T. Nagar", union=["w354985267"]),
    "prince_jewellery_tnagar": _store("w1127416923", "Prince Jewellery, T. Nagar"),
    "saravana_stores_ranganathan": _store("n365359627", "Super Saravana Stores, Ranganathan Street", at=True,
                                          union_at=["n4681428855"], union=["w234525655"]),
    "saravana_selvarathinam": _store("n13513795801", "Saravana Selvarathnam, South Usman Road", at=True),
    "nalli_tnagar": _store("n10296863774", "Nalli 100, Usman Road", at=True),
    "naidu_hall_pondy_bazaar": _store("n2001081759", "Naidu Hall, Pondy Bazaar", at=True),
    "grt_jewellers_tnagar": _store("n4695173590", "GRT Jewellers, T. Nagar", at=True),
    "saravana_stores_padi": _store("w1542982524", "The Legend New Saravana Stores, Padi", "inside"),
    "super_saravana_porur": _store("w1559399089", "Super Saravana Stores, Porur"),
    "saravana_stores_chromepet": _store("w369389652", "Super Saravana Stores, Chromepet"),
    "saravana_stores_omr": _store("w355635133", "Saravana Stores The Crown Mall (closed), Karapakkam"),
    "saravana_stores_purasaiwalkam": _store("w354292720", "Super Saravana Stores, Purasaiwalkam"),
    # Mamallapuram, completed at the owner's request (12 Nov): the rest of the Group of Monuments on
    # the hill (caves, mandapams, the Olakkanesvara temple, the lighthouse) and the Tiger Cave
    "mamallapuram_hill": _place("w103163461", "Group of Monuments, Mamallapuram", "heritage", grid=10, grid_reach=0,
                                clear_rock=True, thin=0.35, feat=60, kinds_add=["path"],
                                extra_bids=["o53fb7a42-dd80-4a"], supp_bids=["o53fb7a42-dd80-4a"],
                                extra=["w596622866", "n5096042199", "w596624664", "n5517872608", "n5517872748", "n5517874190",
                                       "n5517872769", "n353978517", "n5518300719", "n5517879855", "w1552901513", "n353978541",
                                       "w597062775", "n5685948849", "n5517871828", "n353978532",
                                       "w1552901507", "w1552901508", "w1552901509", "w1552901510", "w1552901511"]),
    "tiger_cave": _place("w123059911", "Tiger Cave, Saluvankuppam", "heritage", grid=10, grid_reach=0, thin=0.35,
                         extra=["w224684384"], kinds_add=["path"]),
    # Thirukadalmallai, one of the 108 Divya Desams, in the town just south of the hill
    "sthalasayana_perumal": _place("w98366356", "Sthalasayana Perumal Temple, Mamallapuram", "heritage", feat=15, grid=10, grid_reach=0, thin=0.3),
    # ---- famous places, round 2 (owner's "Yes, add all 45", 12 Nov): found by the gap audit of mapped
    # famous places that no landmark covered. mode="auto": a building drops itself, a compound its inside.
    # churches and mosques
    "luz_church": _place("w1419893342", "Luz Church (Our Lady of Light), Mylapore", "worship", mode="auto"),
    "st_andrews_kirk": _place("w27768993", "St Andrew's Church (the Kirk), Egmore", "worship", mode="auto"),
    "armenian_church": _place("w1076727642", "Armenian Church of the Virgin Mary, George Town", "worship", mode="auto",
                              supp_extra=["w1076727641"]),
    "st_georges_cathedral": _place("w952172166", "St George's Cathedral", "worship", mode="auto"),
    "thousand_lights_mosque": _place("w217662069", "Thousand Lights Mosque", "worship", mode="auto"),
    "big_wallajah_mosque": _place("w1080595427", "Wallajah Big Mosque, Triplicane", "worship", mode="auto", supp_bids=["o37c8d56e"]),
    "velankanni_besant_nagar": _place("w355724162", "Annai Velankanni Shrine, Besant Nagar", "worship", mode="auto", union=["w682756109"]),
    "st_thomas_mount": _place("w353687583", "St Thomas Mount", "worship", mode="auto", grid=10, grid_reach=400, terrain=True,
                              extra=["w32553814", "n11491541463", "n11491541464", "n11491541465", "n11491541466", "n3999000672", "r5282280"],
                              supp_extra=["w353687584", "w353687585", "w353687587"]),
    # temples in the city
    "kesava_perumal": _place("w208570708", "Adi Kesava Perumal Temple, Mylapore", "worship", mode="auto", extra=["w24270487"]),
    "ramakrishna_math_temple": _place("w208572071", "Ramakrishna Math Universal Temple, Mylapore", "worship", mode="auto"),
    # OSM maps the temple as three halls inside a compound wall that is open at its gateways: the site is their hull
    "marundeeswarar_temple": _place("w680969891", "Marundeeswarar Temple, Thiruvanmiyur", "worship",
                                    site_hull=["w30314155", "w680969891", "w680969892", "w680969893"], extra=["w29047592"]),
    "kalikambal_temple": _place("w1105422225", "Kalikambal Temple, George Town", "worship", mode="auto"),
    "kachaleeswarar_temple": _place("w217849587", "Kachaleeswarar Temple, George Town", "worship", mode="auto"),
    "madhya_kailash": _place("w102472712", "Madhya Kailash Temple, Adyar", "worship", mode="auto", clear=0.5),
    "iskcon_chennai": _place("r21206250", "ISKCON Temple, Chennai", "worship", mode="auto"),
    # temples around the region
    "thyagarajaswamy_thiruvottiyur": _place("w33071134", "Thyagarajaswamy Temple, Thiruvottiyur", "worship", kinds_add=["path", "road"]),
    # the tank across Perumal Koil Street; w354746539 stands inside a new block the model traces from 2026 imagery
    "karumariamman_thiruverkadu": _place("w102574432", "Devi Karumariamman Temple, Thiruverkadu", "worship", kinds_add=["path", "road"],
                                         extra=["w102574453", "w354746539"], supp_extra=["w354746539"]),
    # OSM maps Kamakshi and Ulagalantha only in pieces (the shrine, towers, stretches of compound wall): the site is their hull
    "kamakshi_amman_kanchi": _place("w368576617", "Kamakshi Amman Temple, Kancheepuram", "worship", feat=40, kinds_add=["path", "road"],
                                    site_hull=["w368576617", "w368576620", "w368576619", "w48891334", "w368576615", "w368576616"],
                                    extra=["r5476791", "w368576618"], supp_extra=["w368576618"]),
    "ulagalantha_perumal": _place("w368577204", "Ulagalantha Perumal Temple, Kancheepuram", "worship", feat=40, kinds_add=["path", "road"],
                                  site_hull=["w368577204", "w368577203", "w368577202", "w95385721"], extra=["w100083495"]),
    "kumarakottam_temple": _place("w99616250", "Kumarakottam Temple, Kancheepuram", "worship", kinds_add=["path", "road"],
                                  exclude=["w608981820"]),
    # the hill stairway, the Saravana Poigai tank 510 m east at its foot and the ghat road
    "thiruttani_murugan": _place("w830928034", "Thiruttani Murugan Temple", "worship", grid=10, grid_reach=600, feat=40,
                                 kinds_add=["path", "road"], extra=["w830928027", "w372780748", "w195693225"]),
    "veeraraghava_tiruvallur": _place("w910297560", "Veeraraghava Swamy Temple, Tiruvallur", "worship", kinds_add=["path", "road"],
                                      extra=["w174970717"]),
    "masilamaneeswarar_temple": _place("r21439944", "Masilamaneeswarar Temple, Thirumullaivoyal", "worship", kinds_add=["path", "road"]),
    "thiruvalangadu_temple": _place("w372781084", "Vadaranyeswarar Temple, Thiruvalangadu", "worship", kinds_add=["path", "road"],
                                    extra=["w372780976"], grid=10, grid_reach=300,
                                    # the shrine on the tank's west bank, built by the model
                                    extra_bids=["o83c1e6f4"], supp_bids=["o83c1e6f4"]),
    # memorials and monuments
    # the satellite footprint next to the statue is a beach stall, not the pedestal: nothing is suppressed
    "triumph_of_labour": _place("n310981471", "Triumph of Labour, Marina", "memorial", mode=None, feat=40),
    # the model draws Victory Park's shelters and kiosks too (w1130557238 to w1130557250), so the park is the site
    "victory_war_memorial": _place("r15256242", "Victory War Memorial", "memorial", mode="inside", union=["w1130557261"], feat=40,
                                   kinds_add=["path", "road"], clear_pts=[(80.285655, 13.073496, 13)]),
    # four satellite buildings in the grounds that the overlap test leaves out (o31bf55e7 is probably a tree)
    "rajiv_gandhi_memorial": _place("w23650094", "Rajiv Gandhi Memorial, Sriperumbudur", "memorial", mode="auto", grid=10, grid_reach=0,
                                    kinds_add=["path", "road", "enclosure"], extra_bids=["oe33575f8", "o7c754a9b", "o31bf55e7", "of472d494"],
                                    clear_pts=[(79.9454, 12.960172, 32), (79.944959, 12.959624, 22)]),
    # with the rest of the row: the Rettaimalai Srinivasan Manimandapam w364295663, the language martyrs' memorial
    # w28404792, the Thiyagigal Manimandapam w28404793 and the pavilion of VOC's oil press w364295554
    "guindy_memorials": _place("w28404790", "Kamaraj, Rajaji and Bhaktavatsalam memorials, Guindy", "memorial", mode="self",
                               union=["w28404798", "w28404791", "w364295663", "w28404792", "w28404793", "w364295554"], feat=40,
                               kinds_add=["path", "road"],
                               sub_add=[("w364295663", "Rettaimalai Srinivasan Memorial"), ("w28404792", "Language Martyrs' Memorial"),
                                        ("w28404793", "Thiyagigal Manimandapam"), ("w364295554", "VOC's Oil Press")]),
    "ambedkar_memorial": _place("n310504179", "Ambedkar Manimandapam, Adyar", "memorial", mode="self", at=True, feat=40, kinds_add=["path", "road"],
                                clear_pts=[(80.267057, 13.019095, 10)]),
    "sivaji_memorial": _place("n7016742492", "Sivaji Ganesan Memorial, Adyar", "memorial", mode="self", at=True, at_reach=35, feat=40, kinds_add=["road"],
                              clear_pts=[(80.259248, 13.016071, 5)]),
    # the fountain promenade and the round lakeside platform, which the record missed
    "anna_nagar_tower": _place("w24240071", "Anna Nagar Tower Park", "memorial", mode="inside", kinds_add=["path", "road", "pitch"],
                               extra=["w651861530"], extra_bids=["ob83bbcb8"],
                               clear_pts=[(80.214127, 13.087352, 13), (80.213282, 13.085775, 13)],
                               clear_feats=[("w651861526", 2, 0), ("w651861530", 1, 0)]),
    # heritage buildings
    "dare_house": _place("w1076583951", "Dare House, Parry's Corner", "heritage", mode="auto", kinds_add=["road"]),
    "victoria_technical_institute": _place("w1128509239", "Victoria Technical Institute", "heritage", mode="auto", kinds_add=["road"]),
    "police_museum": _place("w355095196", "Tamil Nadu Police Museum, Egmore", "heritage", mode="auto", kinds_add=["road"]),
    "brodie_castle": _place("n410623178", "Brodie Castle (Thenral)", "heritage", mode="self", at=True, feat=40, kinds_add=["path", "road"]),
    # the grand stair and its north-west pedestal are satellite footprints the model builds
    "rajaji_hall": _place("w1137590796", "Rajaji Hall", "heritage", mode="auto", kinds_add=["path", "road"],
                          supp_bids=["o83b09d68", "o116372a2"]),
    "kalaivanar_arangam": _place("w653527265", "Kalaivanar Arangam", "heritage", mode="auto", kinds_add=["road"]),
    # other famous sites
    # the model plants its own scrub over the ruin; the unmapped ground reads green
    "fort_geldria": _place("w103450655", "Fort Geldria, Pulicat", "heritage", mode="auto", grid=10, grid_reach=0, kinds_add=["path", "road"],
                           cover="green", clear=0.5),
    "dutch_cemetery_pulicat": _place("w103432066", "Dutch Cemetery, Pulicat", "heritage", mode="auto", kinds_add=["path", "road"], clear=0.5),
    # five exhibits the model builds on their satellite footprints
    "railway_museum": _place("n4691858189", "Rail Museum, ICF", "leisure", mode=None, feat=150, grid=10, grid_reach=0, kinds_add=["path", "road", "rail"],
                             supp_bids=["od5173370-56a9-48", "obe81645e-12cf-4a", "o194af865-8f3e-42", "oc9c70d6f-c793-41", "o186b8f7c-4d21-43"]),
    "cholamandal": _place("w438356557", "Cholamandal Artists' Village", "leisure", mode="auto", kinds_add=["path", "road"]),
    "chennai_trade_centre": _place("w28224960", "Chennai Trade Centre", "leisure", mode="auto", kinds_add=["path", "road"],
                        # Fintech City (its own landmark) out; the four gates in
                        exclude=["w1530042363"], extra=["n3734187581", "n3734187582", "n3734245366", "n3734187569"]),
    "muttukadu_boat_house": _place("w1486899960", "Muttukadu Boat House", "leisure", mode="auto", kinds_add=["path", "road", "pier"],
                        # the outer walkway and the restaurant boat's axis
                        extra=["w1486898109", "w1486898110"]),
    # the model plants the cemetery's own trees between the headstone rows
    "madras_war_cemetery": _place("w32426899", "Madras War Cemetery", "memorial", mode="auto", kinds_add=["path", "road"], clear=0.5),
    "guindy_race_course": _place("w1128388923", "Guindy Race Course", "leisure", mode="auto", grid=20, grid_reach=0, kinds_add=["path", "road", "track", "pitch", "pool"],
                        # no illustrated forest on the open, ponded infield
                        clear_feats=[("r15100686", 0, "fill")]),
    # famous cinemas (owner's pick, 11 Nov)
    "sathyam_cinemas": _place("w154030371", "PVR Sathyam Cinemas", "cinema", supp_bids=["oe6d902bf", "oee7bc761"]),
    "devi_cineplex": _place("w1130786900", "Devi Cineplex", "cinema", mode="self"),
    "albert_theatre": _place("w1108157142", "Albert Theatre", "cinema", mode="self"),
    "kasi_theatre": _place("w35126443", "Kasi Theatre", "cinema", mode="self"),
    # Udhayam (1983) closed in Dec 2024 and was demolished in Feb-Mar 2025; its plot is the hoarded site
    # w215475865. The OSM point and "theatre" tag beside it sit on the Ashok Nagar fire station.
    "udhayam_theatre": _place("w215475865", "Udhayam Theatre site (demolished 2025)", "cinema", mode="inside"),
    "kamala_cinemas": _place("n577376035", "Kamala Cinemas", "cinema", mode="self", at=True),
    "rohini_silver_screens": _place("w219516143", "Rohini Silver Screens", "cinema", union=["w219516141"]),
    "woodlands_symphony": _place("w1237662345", "Woodlands Symphony", "cinema", mode="self"),
    "mayajaal": _place("n415874078", "Mayajaal", "cinema", mode="self", at=True),
    # universities and colleges
    "iit_madras": _place("w24730814", "IIT Madras", "univ", grid=40, grid_reach=0,
                         extra=["w1458957614", "w589416424", "w1459251518", "w589916791", "w27768533", "n268789828"]),
    "ceg_anna_university": _place("w24831558", "College of Engineering, Guindy (Anna University)", "univ", grid=20, grid_reach=0),
    "madras_university_chepauk": _place("w23895842", "University of Madras, Chepauk", "univ", grid=10, grid_reach=0),
    "madras_christian_college": _place("w28260605", "Madras Christian College", "univ", grid=40, grid_reach=0),
    "loyola_college": _place("w24375417", "Loyola College", "univ"),
    "madras_medical_college": _place("r12135513", "Madras Medical College", "univ"),
    "queen_marys_college": _place("w24261542", "Queen Mary's College", "univ"),
    "pachaiyappas_college": _place("w28162037", "Pachaiyappa's College", "univ"),
    "kalakshetra": _place("w29046944", "Kalakshetra", "univ"),
    # hospitals
    "rajiv_gandhi_ggh": _place("w27618339", "Rajiv Gandhi Government General Hospital", "hosp", kinds_add=["road"]),
    "omandurar_hospital": _place("w217960574", "Government Multi Super Speciality Hospital, Omandurar", "hosp",
                                 extra=["n258991861"], kinds_add=["road"]),
    "stanley_hospital": _place("w28345285", "Stanley Medical College and Hospital", "hosp", union=["w47416302", "w28345287"],
                               kinds_add=["road"]),
    "egmore_eye_hospital": _place("w29116157", "Regional Institute of Ophthalmology, Egmore", "hosp", kinds_add=["road"]),
    "apollo_greams_road": _place("w211260239", "Apollo Hospitals, Greams Road", "hosp", kinds_add=["road"], clear=0.5),
    "sankara_nethralaya": _place("w209546207", "Sankara Nethralaya", "hosp", kinds_add=["road"]),
    "sri_ramachandra": _place("w28493363", "Sri Ramachandra Institute, Porur", "hosp", grid=40, grid_reach=0, kinds_add=["road"]),
    "gleneagles_global": _place("w765605778", "Gleneagles HealthCity Chennai", "hosp", kinds_add=["road"]),
    # leisure: zoo, parks, science, theme parks
    # tile trees: none in the open enclosures, the exhibit pens, the aquarium pond, the aviary dome, the butterfly park and
    # the entrance (drive, plaza, parking); thinned inside the Circular road; the forest beyond stays dense
    "vandalur_zoo": _place("w28206920", "Arignar Anna Zoological Park, Vandalur", "leisure", grid=40, grid_reach=0,
                           kinds_add=["path", "road", "enclosure", "wood", "exhibit"],
                           clear_kinds=[("enclosure", 2), ("exhibit", 10)],
                           clear_feats=[("w83300094", 2, 0), ("w83300092", 4, 0), ("w87437326", 4, 0), ("w1358401586", 15, 0),
                                        ("w210551086", 3, 0), ("w1517998851", 20, 25), ("w64388615", 18, 25), ("w71259150", 15, 25)],
                           thin=0.45, thin_zone="w64388650", cover="park"),
    "guindy_childrens_park": _place("w28404811", "Children's Park, Guindy", "leisure", kinds_add=["path", "road", "enclosure", "exhibit"],
                                    extra=["n3800626553", "w376657517"]),
    "chennai_snake_park": _place("w344477101", "Chennai Snake Park", "leisure", kinds_add=["path", "road", "enclosure", "exhibit"]),
    "semmozhi_poonga": _place("w25808365", "Semmozhi Poonga", "leisure", kinds_add=["path", "road"],
                              clear_feats=[("w459808178", 8, 0), ("w459810756", 6, 0)],
                              clear_pts=[(80.251425, 13.050882, 13), (80.250877, 13.051008, 8), (80.251045, 13.051030, 8),
                                         (80.251721, 13.050641, 10)]),
    # opened in 2024 on the old Horticultural Society garden across from Semmozhi Poonga (added 12 Nov)
    "kalaignar_centenary_park": _place("w23954915", "Kalaignar Centenary Park", "leisure", kinds_add=["path", "road", "pool", "pitch"],
                                       clear_feats=[("w364145176", 28, 0), ("w1321929236", 14, 0), ("w1321929235", 25, 0),
                                                    ("w1321929234", 6, 0), ("w1321929233", 6, 0)],
                                       clear_pts=[(80.254465, 13.050971, 14), (80.253721, 13.049553, 18), (80.253424, 13.050324, 18),
                                                  (80.254230, 13.049839, 16), (80.254957, 13.051117, 9), (80.253732, 13.050216, 8),
                                                  (80.253741, 13.050337, 8), (80.254466, 13.051705, 6), (80.253981, 13.049844, 5)]),
    "tholkappia_poonga": _place("w32256323", "Tholkappia Poonga (Adyar Eco Park)", "leisure", kinds_add=["path", "road"],
                                extra=["w1371040975", "n12698047381", "w1371040973"],
                                clear_feats=[("w1371040972", 6, 0), ("w1371040974", 5, 0), ("w211638792", 12, 15), ("w24339597", 4, 0)],
                                clear_pts=[(80.266200, 13.019895, 8), (80.264802, 13.020209, 10)]),
    "theosophical_society": _place("w28281733", "Theosophical Society, Adyar", "leisure", kinds_add=["path", "road", "tree"],
                                   clear_kinds=[("building", 3), ("footprint", 3), ("shrine", 5)],
                                   # the banyan's crown, the HQ forecourt and river terrace, the Buddhist shrine and pond, the
                                   # library garden, the Temple of Light, the mosque court, the River Bungalow, both gates and
                                   # the roundabout trilithon (the modeller's zones)
                                   clear_pts=[(80.268324, 13.010167, 40), (80.263462, 13.011530, 45), (80.266163, 13.010863, 25),
                                              (80.267120, 13.008325, 12), (80.266687, 13.008778, 12), (80.274205, 13.008176, 18),
                                              (80.264888, 13.011213, 12), (80.266225, 13.007809, 10), (80.259420, 13.010366, 12),
                                              (80.268015, 13.009803, 8)],
                                   # named from the Society's 2022 campus map (OSM leaves them unnamed)
                                   sub_add=[("w379698232", "Headquarters Hall"), ("w379698267", "Adyar Library"),
                                            ("w379698233", "Leadbeater Chambers"), ("w379698226", "Blavatsky Bungalow"),
                                            ("w379698268", "Temple of Light")]),
    "periyar_science_centre": _place("w35015788", "Periyar Science Centre and Birla Planetarium", "leisure",
                                     kinds_add=["path", "road", "enclosure"], extra=["w371874545"], cover="park",
                                     clear_feats=[("w211900037", 10, 0), ("w372004565", 5, 0), ("w24775597", 6, 0), ("w371874548", 2, 0),
                                                  ("w371874549", 2, 0), ("w371874547", 2, 0)],
                                     clear_pts=[(80.243301, 13.011606, 15)], thin=0.5, thin_zone="w371874546"),
    "mgm_dizzee_world": _place("w35459480", "MGM Dizzee World", "leisure", kinds_add=["path", "road", "pool"]),
    "vgp_universal_kingdom": _place("w35458852", "VGP Universal Kingdom", "leisure", kinds_add=["path", "road", "pool"]),
    "wonderla_chennai": _place("w1498226027", "Wonderla, Chennai", "leisure", grid=20, grid_reach=0, kinds_add=["path", "road", "pool"]),
    "dakshinachitra": _place("r19819994", "DakshinaChitra", "leisure", kinds_add=["path", "road"]),
    "crocodile_bank": _place("w224684383", "Madras Crocodile Bank", "leisure", kinds_add=["path", "road", "enclosure", "exhibit"]),
    # the tallest towers
    "spr_city": _towers("w217723245", "SPR City and Mall of Madras", union=["w217723246"]),
    "hiranandani_parks": _towers("w130109222", "Hiranandani Parks, Egattur", grid=20, grid_reach=0,
                                 extra=["w1091014282", "w652929411", "w652929410", "w1091138283", "w1091138282"]),
    "baashyaam_enchanted": _towers("w1373636363", "Baashyaam Enchanted"),
    "dinesh_vihar": _towers("w1378836935", "Dinesh Vihar AWHO"),
    "dlf_garden_city": _towers("w237100005", "DLF Garden City", union=["w237100084"]),
    # apartments by builders the owner asked for (28 Nov 2026): Amarprakash (Thirumudivakkam, Kundrathur, Thiruneermalai) and
    # Jain Housing. OSM maps no outline for most of them: ring_ll holds outlines traced on Esri imagery.
    "amarprakash_royal_castle": _towers("w595611913", "Amarprakash The Royal Castle, Thirumudivakkam", kinds_add=["road", "path", "pool", "pitch"], thin=0.3,
                                        ring_ll=[[(80.095753, 12.968608), (80.096303, 12.968628), (80.097064, 12.968596), (80.097086, 12.968168), (80.097321, 12.968131), (80.097342, 12.967413), (80.097166, 12.967382), (80.097166, 12.966742), (80.097062, 12.966389), (80.0967, 12.966151), (80.096296, 12.96597), (80.096099, 12.96597), (80.09539, 12.966172), (80.094976, 12.966373), (80.09464, 12.96654), (80.09464, 12.966827), (80.094785, 12.96713), (80.094976, 12.967362), (80.095458, 12.967261), (80.095468, 12.967988), (80.095737, 12.968038)]]),
    "amarprakash_palm_riviera": _towers("w596878252", "Amarprakash Venezian Palm Riviera, Thirumudivakkam", kinds_add=["road", "path", "pool"], thin=0.3,
                                        ring_ll=[[(80.095731, 12.972751), (80.096359, 12.972046), (80.097083, 12.971549), (80.097727, 12.971235), (80.098091, 12.970974), (80.098123, 12.97032), (80.098123, 12.969756), (80.095913, 12.969819), (80.095806, 12.969944), (80.095785, 12.971376), (80.096128, 12.971481), (80.096139, 12.972035), (80.095559, 12.972087)]]),
    "amarprakash_temple_waves": _towers("w1314293265", "Amarprakash Temple Waves, Kundrathur", kinds_add=["road", "path", "pool"], thin=0.3,
                                        ring_ll=[[(80.106483, 12.976745), (80.106591, 12.977174), (80.108629, 12.977216), (80.109069, 12.977111), (80.108801, 12.976369), (80.108361, 12.976003), (80.107959, 12.975873), (80.10761, 12.976003), (80.107288, 12.976265), (80.106859, 12.976369), (80.106537, 12.976421)], [(80.10761, 12.975622), (80.108066, 12.975622), (80.108082, 12.975805), (80.108897, 12.975763), (80.109766, 12.97558), (80.109756, 12.974435), (80.109031, 12.974383), (80.108951, 12.974121), (80.10827, 12.974132), (80.108243, 12.974811), (80.108071, 12.975125), (80.108055, 12.975402), (80.10761, 12.975392)]]),
    "amarprakash_heritage": _towers("w1408503141", "Amarprakash The Heritage, Thiruneermalai", kinds_add=["road", "path", "pool"], thin=0.3),
    "amarprakash_saffron_heights": _towers("w354738257", "Amarprakash Saffron Heights, Pallavaram", kinds_add=["road", "path", "pool"], thin=0.3,
                                           ring_ll=[[(80.17012, 12.95676), (80.17138, 12.95676), (80.17138, 12.95609), (80.17012, 12.95609)]]),
    "amarprakash_lilac": _towers("w1481280847", "Amarprakash The Lilac, Rajakilpakkam", kinds_add=["road", "path"], thin=0.3,
                                 ring_ll=[[(80.15597, 12.9192), (80.15644, 12.9192), (80.15644, 12.9189), (80.15597, 12.9189)]]),
    "amarprakash_temple_waves_south": _towers("w719127040", "Amarprakash Temple Waves (south block), Kundrathur", kinds_add=["road", "path"], thin=0.3,
                                              ring_ll=[[(80.10816, 12.9741), (80.10868, 12.9741), (80.10868, 12.97352), (80.10816, 12.97352)]]),
    # famous-builder apartments (30 Nov 2026)
    "lt_eden_park": _towers("w641944096", "L&T Eden Park, Siruseri", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "tvh_ouranya_bay": _towers("w636473592", "TVH Ouranya Bay, Padur", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "godrej_azure": _towers("w1409185604", "Godrej Azure, Padur", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "sobha_winchester": _towers("w1409528319", "Sobha Winchester, Kovilambakkam", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "radiance_mandarin": _towers("w1547559404", "Radiance Mandarin, Thoraipakkam", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "alliance_orchid_springs": _towers("w1288905114", "Alliance Orchid Springs, Korattur", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "casagrand_crescendo": _towers("w1563199421", "Casagrand Crescendo, Mogappair", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "prestige_bella_vista": _towers("w606141661", "Prestige Bella Vista, Iyyappanthangal", kinds_add=["road", "path", "pool", "pitch"], thin=0.3, ring_ll=[[(80.130047, 13.043555), (80.130201, 13.044018), (80.131101, 13.044401), (80.131383, 13.044327), (80.131518, 13.044214), (80.131275, 13.043382), (80.131179, 13.042418), (80.131583, 13.042097), (80.132698, 13.041692), (80.133062, 13.041427), (80.133254, 13.041038), (80.132933, 13.040096), (80.132363, 13.040205), (80.131345, 13.040089), (80.131076, 13.040183), (80.130941, 13.041148), (80.130663, 13.041237), (80.130286, 13.041532), (80.130459, 13.042192), (80.130344, 13.043062)]]),
    "brigade_xanadu": _towers("w1548832002", "Brigade Xanadu, Mogappair West", kinds_add=["road", "path", "pool", "pitch"], thin=0.3, union=["w1548832000", "w1548832001", "w1548832003"]),
    "prestige_windsor_park": _towers("w1382598503", "Prestige Windsor Park, Vanagaram", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "prestige_courtyards": _towers("w1373996228", "Prestige Courtyards, Perumbakkam", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "mahindra_aqualily": _towers("w1026900588", "Mahindra Aqualily, Mahindra World City", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    # famous-builder apartments, second batch (30 Nov 2026)
    "metrozone": _towers("w219521471", "The Metrozone, Anna Nagar", kinds_add=["road", "path", "pool", "pitch"], thin=0.3, ring_ll=[[(80.19653, 13.080157), (80.195678, 13.079513), (80.19512, 13.079472), (80.192969, 13.080214), (80.193085, 13.080631), (80.192983, 13.080835), (80.19327, 13.081278), (80.193534, 13.081533), (80.193598, 13.081879), (80.193476, 13.082203), (80.193553, 13.082553), (80.193787, 13.082734), (80.19375, 13.083084), (80.193847, 13.083577), (80.194153, 13.083753), (80.194545, 13.083594), (80.195239, 13.0837), (80.195249, 13.083426), (80.195244, 13.083141), (80.195102, 13.082854), (80.195123, 13.082728), (80.19525, 13.082624), (80.19525, 13.081477), (80.195179, 13.081014), (80.195185, 13.080984), (80.195199, 13.080957), (80.19525, 13.080916), (80.19525, 13.0808), (80.195414, 13.0808), (80.195433, 13.080818), (80.195462, 13.080827), (80.195539, 13.080818), (80.195557, 13.080805), (80.195569, 13.080785), (80.195603, 13.080668), (80.195696, 13.080623), (80.195782, 13.080543), (80.196302, 13.080178), (80.196336, 13.080162), (80.196375, 13.080161), (80.1966, 13.080218), (80.1966, 13.080153)]]),
    "tvh_lumbini_square": _towers("w217722051", "TVH Lumbini Square, Purasaiwalkam", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "brigade_residences_wtc": _towers("w1115505195", "Brigade Residences at WTC, Perungudi", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "baashyaam_crown_residences": _towers("w1158393675", "Baashyaam Crown Residences, Koyambedu", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "kg_signature_city": _towers("w1395443521", "KG Signature City, Mogappair", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "jains_inseli_park": _towers("w642838219", "Jains Inseli Park, Padur", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "casagrand_athens": _towers("w1528413079", "Casagrand Athens, Mogappair", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "ceebros_one74": _towers("w208597930", "Ceebros One 74, MRC Nagar", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "alliance_galleria": _towers("w1408500765", "Alliance Galleria Residences, Pallavaram", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "akshaya_tango": _towers("w1373636358", "Akshaya Tango, Thoraipakkam", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "ramaniyam_ocean_dew": _towers("w1354435856", "Ramaniyam Ocean Dew, Pallikaranai", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "casagrand_ecr14": _towers("w1378836939", "Casagrand ECR14, Kanathur", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "hiranandani_parks_oragadam": _towers("w1212023957", "Hiranandani Parks, Oragadam", kinds_add=["road", "path", "pool", "pitch"], thin=0.3,
                                           ring_ll=[[(79.958607, 12.816369), (79.958285, 12.816292), (79.957379, 12.815739), (79.956937, 12.814426), (79.957623, 12.810044), (79.957942, 12.809704), (79.958772, 12.809531), (79.959267, 12.809786), (79.960583, 12.812063), (79.961434, 12.814882), (79.961341, 12.815193), (79.961123, 12.815394), (79.95943, 12.816128)]]),
    "appaswamy_greensville": _towers("w1544073577", "Appaswamy Greensville, Sholinganallur", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "purva_windermere": _towers("w715543613", "Purva Windermere, Pallikaranai", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "olympia_grande": _towers("w1080350747", "Olympia Grande, Pallavaram", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "thiruveneeswarar_temple": _place("w597410959", "Thiruveneeswarar Temple, Thirumudivakkam", "worship",
                                      kinds_add=["path", "road"], clear=0.5,
                                      ring_ll=[[(80.083295, 12.965681), (80.083333, 12.965889), (80.083675, 12.965848), (80.083645, 12.965685), (80.083573, 12.965626)]]),
    "thiruneermalai_neervanna_perumal": _place("w369823071", "Thiruneermalai Neervanna Perumal and Ranganatha Temples", "worship",
        kinds_add=["path", "road", "steps"], feat=20, terrain=True, grid=10, grid_reach=300, clear=0.5,
        clear_feats=[("w335568733", 9, 10)],
        extra=["w335568733", "w175799902", "w369823070", "w369823782", "w335568737"],
        extra_bids=["od223d6c8", "o87bb137a", "o80de2a53", "o5930c8b9", "o0f6eab08", "oe4a8af5a"],
        supp_bids=["od223d6c8", "o87bb137a", "o80de2a53", "o5930c8b9", "o0f6eab08", "oe4a8af5a", "w369823783", "w369823784", "w369823785", "w335568737"],
        ring_ll=[[(80.1138, 12.962796), (80.113828, 12.962504), (80.113845, 12.96238), (80.113439, 12.962336), (80.113395, 12.962753)],
                 [(80.114555, 12.963839), (80.114804, 12.963767), (80.114731, 12.96357), (80.114638, 12.963444), (80.114611, 12.963381), (80.114417, 12.96339), (80.114399, 12.963435)],
                 [(80.112041, 12.962649), (80.11216, 12.961804), (80.113185, 12.961942), (80.113066, 12.962786)]]),
    "kundrathur_murugan_temple": _place("n332004889", "Kundrathur Murugan Temple", "worship",
        kinds_add=["path", "road", "steps"], feat=20, terrain=True, grid=10, grid_reach=160, clear=0.5,
        extra=["w102655665", "w102655676"],
        ring_ll=[[(80.092728, 12.985309), (80.093161, 12.985278), (80.093121, 12.984795), (80.092714, 12.98483)],
                 [(80.09295, 12.98536), (80.093125, 12.98536), (80.093125, 12.986215), (80.09295, 12.986215)]]),
    "kundrathur_ooraga_perumal": _place("w369825358", "Thiruvooraga Perumal Temple, Kundrathur", "worship",
        kinds_add=["path", "road"], clear=0.5,
        ring_ll=[[(80.093434, 12.987684), (80.093853, 12.987607), (80.093795, 12.987276), (80.093361, 12.987357)]]),
    "kundrathur_kandhazheeswarar": _place("w102655669", "Kandhazheeswarar Temple, Kundrathur", "worship",
        kinds_add=["path", "road"], clear=0.5,
        ring_ll=[[(80.0935295, 12.9881009), (80.0938712, 12.9879892), (80.093992, 12.9884152), (80.0935925, 12.9885032)]]),
    "dhamma_setu": _place("w1331642714", "Dhamma Setu Vipassana Meditation Centre", "worship",
        kinds_add=["path", "road"], feat=15, clear=0.5,
        ring_ll=[[(80.0923501, 12.9658539), (80.0923855, 12.9642218), (80.0937802, 12.9642783), (80.0937254, 12.9658979)]]),
    "amarprakash_habitat": _towers("w355659315", "Amarprakash Habitat, Rajakilpakkam", kinds_add=["road", "path"], thin=0.3,
        ring_ll=[[(80.1593676, 12.9189262), (80.1595085, 12.9189043), (80.1595297, 12.9190342), (80.1593888, 12.919056)]]),
    "arun_excello_estancia": _towers("w297501602", "Arun Excello Estancia, Potheri", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "mahindra_iris_court": _towers("r17352163", "Mahindra Iris Court, Mahindra World City", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "mahindra_nova": _towers("w563278865", "Mahindra Nova, Mahindra World City", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "appaswamy_platina": _towers("w628762613", "Appaswamy Platina, Porur", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "appaswamy_trellis": _towers("w30890465", "Appaswamy Trellis, Vadapalani", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "vgn_coasta": _towers("w1051956674", "VGN Coasta, Muttukadu", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "ceebros_shyamala_gardens": _towers("w35070074", "Ceebros Shyamala Gardens, Saligramam", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "tvs_emerald_peninsula": _towers("w1339057066", "TVS Emerald Peninsula, Manapakkam", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "appaswamy_banyan_house": _towers("w1232373753", "Appaswamy Banyan House, Alandur", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "bollineni_hillside": _towers("w1410836420", "Bollineni Hillside, Perumbakkam", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "urban_tree_fantastic": _towers("w1382598500", "Urban Tree Fantastic, Vanagaram", kinds_add=["road", "path", "pool", "pitch"], thin=0.3),
    "jains_alpine_meadows": _towers("w180145733", "Jains Alpine Meadows, Thiruneermalai", kinds_add=["road", "path", "pool", "pitch"], thin=0.3,
                                    ring_ll=[[(80.121422, 12.963278), (80.121991, 12.963095), (80.122366, 12.962457), (80.122286, 12.96183), (80.122045, 12.960993), (80.121642, 12.960094), (80.12124, 12.958944), (80.120784, 12.958552), (80.120612, 12.958473), (80.120135, 12.95897), (80.120103, 12.95953), (80.120306, 12.960141), (80.120703, 12.960209), (80.119673, 12.960523), (80.119609, 12.960957), (80.119502, 12.961009), (80.119502, 12.961422), (80.119781, 12.961605), (80.120167, 12.961553), (80.120489, 12.961265), (80.120811, 12.961192)]]),
    "jains_advait": _towers("r5296145", "Jains Advait, Thiruneermalai", thin=0.3, hull_pad=4.0, site_hull=["r5296145", "w354561587", "w354561590"]),
    # the top colleges and universities beyond the first 13 (owner's pick, 28 Nov 2026): batch CA city colleges, batch CB big campuses
    "clri": _place("w211900030", "Central Leather Research Institute, Adyar", "univ", kinds_add=["path", "road", "pitch"], feat=30, thin=0.25),
    "stella_maris_college": _place("w23813849", "Stella Maris College", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "dg_vaishnav_college": _place("w30853376", "D. G. Vaishnav College, Arumbakkam", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "womens_christian_college": _place("w28152150", "Women's Christian College, Nungambakkam", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "madras_veterinary_college": _place("w30246473", "Madras Veterinary College, Vepery", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "govt_arts_college_nandanam": _place("w33744319", "Government Arts College for Men, Nandanam", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "the_new_college": _place("w23954873", "The New College, Royapettah", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "ethiraj_college": _place("w24483959", "Ethiraj College for Women, Egmore", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "am_jain_college": _place("w47798613", "Agurchand Manmull Jain College, Meenambakkam", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "quaid_e_millath_college": _place("w24483965", "Quaid-E-Millath Government College for Women", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "tn_mgr_medical_university": _place("w32544617", "Tamil Nadu Dr. M.G.R. Medical University, Guindy", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "alagappa_college_of_technology": _place("w185284099", "Alagappa College of Technology, Guindy", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "srm_easwari_college": _place("w32945542", "SRM Easwari Engineering College, Ramapuram", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "mnm_jain_engineering_college": _place("w35457616", "MNM Jain Engineering College, Thoraipakkam", "univ", kinds_add=["path", "road", "pitch"], feat=15, thin=0.25),
    "indian_maritime_university": _place("r14030682", "Indian Maritime University, Chennai Campus", "univ", kinds_add=["path", "road", "pitch"], feat=60, thin=0.25),
    "ssn_college": _place("w128920944", "SSN College of Engineering, Kalavakkam", "univ", kinds_add=["path", "road", "pitch"], feat=50, thin=0.25),
    "vit_chennai": _place("w336095563", "Vellore Institute of Technology, Chennai", "univ", kinds_add=["path", "road", "pitch"], feat=50, thin=0.25),
    "sathyabama_university": _place("w1067160183", "Sathyabama Institute of Science and Technology", "univ", kinds_add=["path", "road", "pitch"], feat=50, thin=0.25),
    "hindustan_university": _place("w523736872", "Hindustan Institute of Technology and Science, Padur", "univ", kinds_add=["path", "road", "pitch"], feat=40, thin=0.25),
    "bs_abdur_rahman_university": _place("w158851236", "B. S. Abdur Rahman Crescent Institute, Vandalur", "univ", kinds_add=["path", "road", "pitch"], feat=40, thin=0.25),
    "jeppiaar_engineering_college": _place("w1067904862", "Jeppiaar Engineering College, OMR", "univ", kinds_add=["path", "road", "pitch"], feat=40, thin=0.25),
    "st_josephs_college_of_engineering": _place("w540117491", "St. Joseph's College of Engineering, OMR", "univ", kinds_add=["path", "road", "pitch"], feat=40, thin=0.25),
    "saveetha_engineering_college": _place("w95639919", "Saveetha Engineering College, Thandalam", "univ", kinds_add=["path", "road", "pitch"], feat=40, thin=0.25),
    "sri_venkateswara_college_of_engineering": _place("w23649046", "Sri Venkateswara College of Engineering, Sriperumbudur", "univ", kinds_add=["path", "road", "pitch"], feat=40, thin=0.25),
    "panimalar_engineering_college": _place("w95639900", "Panimalar Engineering College, Poonamallee", "univ", kinds_add=["path", "road", "pitch"], feat=40, thin=0.25),
    "rajalakshmi_engineering_college": _place("w371688528", "Rajalakshmi Engineering College, Thandalam", "univ", kinds_add=["path", "road", "pitch"], feat=30, thin=0.25),
    "velammal_engineering_college": _place("w354248394", "Velammal Engineering College, Surapet", "univ", kinds_add=["path", "road", "pitch"], feat=30, thin=0.25),
    # Rajiv School of Excellence, Ganapathi Nagar, Alapakkam; OSM has it only as a point
    "rajiv_school_of_excellence": _place("n5992069281", "Rajiv School of Excellence, Alapakkam", "univ", mode="self", feat=70,
        kinds_add=["path", "road", "pitch"], front=[0.0, -1.0],
        # OSM puts the point 1.1 km off: the compound and its walled ground traced on imagery (DIGIPIN 4T3-9MT-PJL9)
        ring_ll=[[(80.159372, 13.048363), (80.160086, 13.048365), (80.160086, 13.047992), (80.159375, 13.047989)],
                 [(80.159391, 13.047944), (80.159589, 13.047944), (80.159589, 13.047615), (80.159398, 13.047615)]],
        supp_bids=["o10a4ac4e-0544-44"],
        clear_pts=[(80.159788, 13.048193, 18), (80.160055, 13.048184, 8), (80.15949, 13.04778, 16)]),
}
MODELS.update(EXTRA)
# satellite footprints a model covers that are not buildings (checked against imagery), by landmark
_DROPS = json.loads((Path(__file__).resolve().parent / "data" / "landmark_drops.json").read_text())
for _k, _ids in _DROPS.items():
    if not _k.startswith("_") and _k in MODELS:
        MODELS[_k] = dict(MODELS[_k], supp_bids=list(MODELS[_k].get("supp_bids", [])) + _ids)
MODELS["kamarajar_port"] = dict(MODELS["kamarajar_port"], supp_ids=["w382881868"])
# Phoenix Marketcity's model covers Palladium next door too
MODELS["phoenix_marketcity"] = dict(MODELS.get("phoenix_marketcity", {}), union=["w1132414645"], title="Phoenix Marketcity and Palladium",
                                    supp_extra=["w1132412543"])
MODEL_DIR = Path(__file__).resolve().parent.parent / "src" / "landmarks" / "models"
TA_OVERRIDE = {"chennai_central": "சென்னை சென்ட்ரல்", "kumaran_silks": "குமரன் சில்க்ஸ்",
               # OSM lists two forms; this one has the right sandhi and no dash
               "iit_madras": "இந்திய தொழில்நுட்பக் கழகம் சென்னை"}
FRONT_OVERRIDE = {"chennai_central": [0.0, 1.0], "napier_bridge": [0.0, 0.0]}
CENTRAL_FRONT_WAY = "w214739119"


# ------------------------------------------------------------------ landmarks
def element_geom(ctx, oid):
    for table, kind in (("areas", "a"), ("lines", "l")):
        r = ctx.con.execute(f"SELECT g, t FROM read_parquet('{RAW / 'osm' / (table + '.parquet')}') WHERE id = '{oid}'").fetchone()
        if r:
            return to_local(shapely.from_wkb(bytes.fromhex(r[0]))), json.loads(r[1])
    r = ctx.con.execute(f"SELECT x, y, t FROM read_parquet('{RAW / 'osm' / 'points.parquet'}') WHERE id = '{oid}'").fetchone()
    if r:
        x, z = project(r[0], r[1])
        return shapely.Point(float(x), float(z)), json.loads(r[2])
    return None, {}


def ring_list(poly, tol=0.4):
    p = poly.simplify(tol, preserve_topology=True)
    if p.geom_type == "MultiPolygon":
        p = max(p.geoms, key=lambda g: g.area)
    return [round(float(v), 1) for v in np.asarray(p.exterior.coords)[:-1].ravel()]


def central_building(ctx, station):
    """OSM maps only the platform roofs at Central; the red heritage block is illustrated as a
    190 x 28 m footprint along the frontage roof (way 214739119), as in Marina, Live."""
    import shapely.affinity as aff
    g, _ = element_geom(ctx, CENTRAL_FRONT_WAY)
    if g is None or g.geom_type not in ("Polygon", "MultiPolygon"):
        return station
    if g.geom_type == "MultiPolygon":
        g = max(g.geoms, key=lambda p: p.area)
    ang = principal_angle(g)
    c = g.centroid
    rect = aff.rotate(shapely.box(-95, -14, 95, 14), ang, origin=(0, 0), use_radians=True)
    nx, nz = -math.sin(ang), math.cos(ang)
    if nz > 0:
        nx, nz = -nx, -nz
    return aff.translate(rect, c.x + nx * 12, c.y + nz * 12)


FEATURE_TAGS = ("building", "amenity", "man_made", "aeroway", "height", "building:levels", "roof:shape", "layer", "ref", "religion",
                "historic", "tourism", "crane:type", "natural", "water", "bridge", "covered")
# OSM names fixed for display (misspellings), and names that are not monuments (None = no label)
SUB_NAME_FIX = {"Mahishamadhini Cave": "Mahishasuramardini Cave", "Krishna's Butterball": "Krishna's Butter Ball",
                "Tirmurthy Cave": "Trimurti Cave", "Kodikal Mandapam": "Kotikal Mandapam", "Arunjas Penance Model": None,
                "Sri Siva tourist Hall": None, "Mamalla Heritage": None, "Verras": None, "Old lighthouse": None,
                "indian white backed vulture": "Indian white-backed vulture",
                "Walk Through Aviary -  Terrestrial Birds": "Walk-through Aviary, Terrestrial Birds",
                "Walk Through Aviary - Point Calimer Birds": "Walk-through Aviary, Point Calimere Birds",
                "Snake Park": None, "Thiyagaraja Swamy Temple": None,
                # the exact spot of the 1991 blast inside the Rajiv Gandhi memorial; Bhaktavatsalam as Wikipedia spells him
                "Rajiv Gandhi Memorial - Place of Martyrdom": "Place of Martyrdom",
                "Modern Art Gallery": "Cholamandal Centre for Contemporary Art", "Main Gate": None, "Gate 2": None, "Bakthavachalam Memorial": "Bhaktavatsalam Memorial",
                "Aadhipureeswarar Temple(Thiruvotteeswarar)": "Adhipureeswarar Shrine (Thiruvotteeswarar)"}
# feature kinds that get a label of their own inside a landmark site, and names too generic to show
SUB_KINDS = {"historic", "monument", "point", "temple", "shrine", "lighthouse", "statue", "tower", "exhibit", "wood", "tree"}
GENERIC_NAME = __import__("re").compile(r"^(temple pond|pond|tower|entrance|south entrance|north entrance|parking|toilets?|gate)$", __import__("re").I)
DEFAULT_KINDS = {"building", "temple", "shrine", "roof", "station", "water", "wall", "fence", "steps", "platform", "monument", "statue",
                 "historic", "tower", "flagpole", "cross", "mast", "park", "religious", "bridge", "tank", "rock", "point", "construction",
                 "lighthouse", "hangar", "terminal", "footprint"}


def feature_kind(t, gtype):
    aw, mm, b = t.get("aeroway"), t.get("man_made"), t.get("building")
    if aw == "terminal":
        return "terminal"
    if aw in ("tower", "control_tower") or (mm == "tower" and gtype != "line"):
        return "tower"
    if aw == "hangar":
        return "hangar"
    if aw in ("jet_bridge", "windsock", "gate", "apron", "holding_position", "runway"):
        return aw
    if aw == "parking_position":
        return "stand"
    if mm == "crane" or t.get("railway") == "crane":
        return "crane"
    if mm in ("pier", "quay"):
        return "pier"
    if mm in ("breakwater", "groyne"):
        return "breakwater"
    if mm in ("storage_tank", "silo"):
        return "tank"
    if mm in ("lighthouse", "bridge", "flagpole", "cross", "mast"):
        return mm
    if t.get("highway") == "steps":
        return "steps"
    if t.get("highway") in ("footway", "path", "pedestrian", "track", "bridleway") and gtype == "line":
        return "path"
    if t.get("highway") in ("service", "residential", "unclassified", "tertiary", "secondary", "primary", "trunk", "living_street") \
            and gtype == "line":
        return "road"
    if t.get("railway") == "platform" or (t.get("public_transport") == "platform" and gtype != "point"):
        return "platform"
    if t.get("railway") == "rail" and gtype == "line":
        return "rail"
    if t.get("barrier") in ("wall", "city_wall", "retaining_wall"):
        return "wall"
    if t.get("barrier") == "fence" and gtype == "line":
        return "fence"
    if b == "roof":
        return "roof"
    if b == "train_station":
        return "station"
    if b == "temple":
        return "temple"
    if b:
        return "shrine" if t.get("amenity") == "place_of_worship" else "building"
    if t.get("natural") == "water" or t.get("water") or t.get("landuse") in ("reservoir", "basin"):
        return "water"
    if t.get("natural") == "bare_rock":
        return "rock"
    if t.get("tourism") == "artwork":
        return "statue"
    if t.get("historic") in ("memorial", "monument"):
        return "monument"
    if t.get("historic") and t.get("historic") != "archaeological_site":
        return "historic"
    if t.get("landuse") == "construction":
        return "construction"
    if t.get("leisure") in ("park", "garden"):
        return "park"
    if t.get("amenity") == "place_of_worship":
        return "shrine" if gtype == "point" else "religious"
    if t.get("industrial") == "port" or t.get("landuse") == "port":
        return "port"
    if gtype == "area" and (t.get("historic") or t.get("barrier") == "fence"):
        return "area"
    if gtype == "point" and t.get("name") and (t.get("tourism") or t.get("historic")):
        return "point"
    # zoos and nature parks (only records that ask for these kinds get them): mapped enclosures, named safari woods and
    # animal exhibits mapped as bare named points
    if gtype == "area" and (t.get("tourism") == "attraction" or t.get("zoo")) and not t.get("boundary"):
        return "enclosure"
    if gtype == "area" and t.get("name") and (t.get("natural") == "wood" or t.get("landuse") == "forest"):
        return "wood"
    if gtype == "point" and t.get("name") and t.get("natural") == "tree":
        return "tree"
    if gtype == "area" and t.get("leisure") in ("swimming_pool", "water_park"):
        return "pool"
    if t.get("leisure") == "track":
        return "track"
    if gtype == "area" and t.get("leisure") == "pitch":
        return "pitch"
    if gtype == "point" and t.get("name") and set(t) <= {"name", "name:en", "name:ta", "wikipedia", "wikidata", "zoo",
                                                          "attraction", "species", "animal"}:
        return "exhibit"
    return None


def _num(v):
    try:
        return round(float(str(v).replace("m", "").strip().split(";")[0]), 1)
    except (TypeError, ValueError):
        return None


def site_features(ctx, spec, g):
    """Mapped parts of a landmark site (world metres), for the model to build from."""
    zone = g.buffer(spec["feat"])
    shapely.prepare(zone)
    kinds = set(spec.get("kinds") or DEFAULT_KINDS) | set(spec.get("kinds_add", []))
    blk = Block(ctx, *zone.bounds, margin=0)
    out, seen = [], set()

    def accept(k, t, area):
        if k in kinds:
            return k
        if "big" in kinds and k in ("building", "hangar", "shrine") and (t.get("name") or area >= 4000):
            return k
        return None

    def inside_site(geom):
        return g.geom_type != "Point" and geom.intersection(g).area > 0.5 * max(geom.area, 1e-6)

    excluded = set(spec.get("exclude", []))

    def add(oid, t, geom, k, forced=False):
        if oid in seen or oid in excluded:
            return
        gt = "point" if geom.geom_type == "Point" else "line" if "Line" in geom.geom_type else "area"
        if k is None:
            if not forced:
                return
            k = gt
        f = dict(id=oid, k=k)
        if t.get("name:en") or t.get("name"):
            f["n"] = t.get("name:en") or t.get("name")
        h, lv = _num(t.get("height")), _num(t.get("building:levels"))
        if h:
            f["h"] = h
        if lv:
            f["lv"] = lv
        if gt == "area":
            gg = geom if geom.geom_type == "Polygon" else max(geom.geoms, key=lambda q: q.area)
            gg = gg.simplify(2.0 if gg.area > 200000 else 0.3, preserve_topology=True)
            f["r"] = [round(float(v), 1) for v in np.asarray(gg.exterior.coords)[:-1].ravel()]
            holes = [h for h in gg.interiors if shapely.Polygon(h).area >= 4]
            if holes:
                f["hl"] = [[round(float(v), 1) for v in np.asarray(h.coords)[:-1].ravel()] for h in holes]
            c = gg.representative_point()
        elif gt == "line":
            ln = geom if geom.geom_type == "LineString" else max(geom.geoms, key=lambda q: q.length)
            cc = np.asarray(ln.simplify(0.5).coords)
            f["l"] = [round(float(v), 1) for v in cc.ravel()]
            if spec.get("terrain"):
                f["ly"] = [round(float(ctx.terrain_at(x, z)), 1) for x, z in cc]
            c = ln.interpolate(0.5, normalized=True)
        else:
            c = geom
            f["p"] = [round(c.x, 1), round(c.y, 1)]
        f["y"] = round(float(ctx.terrain_at(c.x, c.y)), 1)
        tt = {kk: str(v) for kk, v in t.items() if kk in FEATURE_TAGS}
        if tt:
            f["t"] = tt
        seen.add(oid)
        out.append(f)

    for a in blk.areas:
        if zone.intersects(a["geom"]):
            t, ag = a["tags"], a["geom"]
            k = feature_kind(t, "area")
            kk = accept(k, t, ag.area)
            # named areas (container terminals, docks) and port areas only when they lie in the site
            if kk is None and (("named" in kinds and t.get("name") and ag.area >= 3000) or ("named_port" in kinds and k == "port")) and inside_site(ag):
                kk = k or "area"
            add(a["id"], t, ag, kk)
    for w in blk.lines:
        gl = w.get("_geom")
        oid = f"w{w['id']}"
        if gl is None or oid in seen or not zone.intersects(gl):
            continue
        add(oid, w["tags"], gl, accept(feature_kind(w["tags"], "line"), w["tags"], 0))
    for nid, t in blk.idx.node_tags.items():
        x, z = blk.idx._xz[nid]
        if zone.contains(shapely.Point(x, z)):
            add(f"n{nid}", t, shapely.Point(x, z), accept(feature_kind(t, "point"), t, 0))
    for oid in spec.get("extra", []):
        eg, et = element_geom(ctx, oid)
        if eg is not None:
            if eg.geom_type == "LineString" and eg.is_closed and et.get("highway") is None:
                eg = shapely.Polygon(eg.coords)
            gt = "point" if eg.geom_type == "Point" else "line" if "Line" in eg.geom_type else "area"
            add(oid, et, eg, feature_kind(et, gt), forced=True)
    # satellite footprints (Google, Microsoft, or traced from the 2.5D raster) where OSM maps no building, with their heights
    fp_ids: set[str] = set()
    if "footprint" in kinds:
        # walls and fences are lines: a closed one's ring must not hide the buildings it encloses (DakshinaChitra lost 75
        # footprints and IIT Madras 246 to their compound walls)
        soft = ("park", "religious", "area", "construction", "port", "enclosure", "wood", "pool", "track", "pitch", "wall", "fence")
        osm_polys = [shapely.Polygon(np.asarray(f["r"]).reshape(-1, 2)) for f in out if f.get("r") and f["k"] not in soft]
        osm_u = shapely.union_all(osm_polys) if osm_polys else None
        # "roofs" under 10 m lying on open pitches, running tracks and pools are the court, turf, track or water misread
        # as a building (checked on imagery 13 Nov: 20 of 23 at IIT, CEG, Loyola, Queen Mary's, Stanley, Sri Ramachandra,
        # SPR City and DLF); taller ones (an indoor hall at MCC) and pitches tagged covered or indoor stay
        play = [a["geom"] for a in blk.areas if a["tags"].get("leisure") in ("pitch", "track", "swimming_pool", "water_park")
                and a["tags"].get("covered") != "yes" and a["tags"].get("indoor") != "yes" and not a["tags"].get("building")
                and zone.intersects(a["geom"])]
        play_u = shapely.union_all(play) if play else None
        for row in load_buildings(ctx, *zone.bounds):
            oid, fs, h, x, z = row[0], row[1], row[4], row[6], row[7]
            if fs == 0 or not zone.contains(shapely.Point(x, z)):
                continue
            fg = shapely.from_wkb(bytes.fromhex(row[13]))
            if fg.geom_type == "MultiPolygon":
                fg = max(fg.geoms, key=lambda q: q.area)
            if osm_u is not None and fg.intersection(osm_u).area > 0.5 * fg.area:
                continue
            if play_u is not None and h < 10.0 and fg.intersection(play_u).area > 0.5 * fg.area:
                continue
            fg = fg.simplify(0.3, preserve_topology=True)
            fp_ids.add(str(oid))
            out.append(dict(id=str(oid), k="footprint", bh=round(float(h), 1), y=round(float(ctx.terrain_at(x, z)), 1),
                            r=[round(float(v), 1) for v in np.asarray(fg.exterior.coords)[:-1].ravel()],
                            t={"source": FS_NAMES.get(int(fs), "other")}))
    for bid in spec.get("extra_bids", []):
        row = ctx.con.execute(f"SELECT id, fs, h, x, z, g FROM read_parquet('{PREP / 'buildings.parquet'}') WHERE id LIKE '{bid}%' LIMIT 1").fetchone()
        if row and row[0] not in seen and str(row[0]) not in fp_ids:
            fg = shapely.from_wkb(bytes.fromhex(row[5]))
            if fg.geom_type == "MultiPolygon":
                fg = max(fg.geoms, key=lambda q: q.area)
            fg = fg.simplify(0.3, preserve_topology=True)
            out.append(dict(id=str(row[0]), k="footprint", bh=round(float(row[2]), 1), y=round(float(ctx.terrain_at(row[3], row[4])), 1),
                            r=[round(float(v), 1) for v in np.asarray(fg.exterior.coords)[:-1].ravel()],
                            t={"source": FS_NAMES.get(int(row[1]), "other")}))
            seen.add(row[0])
    # measured heights for mapped buildings (OSM ids in the building table)
    ids = [f["id"] for f in out if f.get("r")]
    if ids:
        q = ",".join(f"'{i}'" for i in ids)
        for oid, h in ctx.con.execute(f"SELECT id, h FROM read_parquet('{PREP / 'buildings.parquet'}') WHERE id IN ({q})").fetchall():
            for f in out:
                if f["id"] == oid:
                    f["bh"] = round(float(h), 1)
    return out


def footprint_at(ctx, pt, reach=14.0):
    """The building footprint (OSM or satellite) under a mapped point, else the nearest within reach."""
    rows = ctx.con.execute(f"""SELECT id, g FROM read_parquet('{PREP / "buildings.parquet"}')
        WHERE x BETWEEN {pt.x - 80} AND {pt.x + 80} AND z BETWEEN {pt.y - 80} AND {pt.y + 80}""").fetchall()
    best = None
    for oid, g in rows:
        fg = shapely.from_wkb(bytes.fromhex(g))
        d = 0.0 if fg.contains(pt) else fg.distance(pt)
        score = (d, fg.area)
        if d <= reach and (best is None or score < best[0]):
            best = (score, fg, oid)
    return (best[1], best[2]) if best else (None, None)


def landmark_records(ctx):
    """Records for every checked landmark (model or not), with geometry in local metres."""
    out = []
    roads = None
    items = [r for r in ctx.check["landmarks"] if r.get("found")]
    known = {r["key"] for r in items}
    for key, spec in EXTRA.items():
        if key in known:
            continue
        _, tags = element_geom(ctx, spec["osm"])
        items.append(dict(key=key, osm=spec["osm"], title=spec["title"], name=tags.get("name:en") or tags.get("name") or spec["title"],
                          name_ta=tags.get("name:ta", ""), found=True))
    for r in items:
        key = r["key"]
        spec = MODELS.get(key, {})
        g, tags = element_geom(ctx, r["osm"])
        if g is None:
            continue
        if spec.get("site"):
            sg, st = element_geom(ctx, spec["site"])
            if sg is not None:
                # a wall loop with a gap where its gateway tower stands still outlines the site
                if sg.geom_type == "LineString" and (sg.is_closed or shapely.Point(sg.coords[0]).distance(shapely.Point(sg.coords[-1])) < 60):
                    sg = shapely.Polygon(sg.coords)
                g, tags = sg, {**tags, **{k: v for k, v in st.items() if k in ("height", "building:levels")}}
        if spec.get("ring_ll"):
            # a compound with no usable outline in OSM (an apartment complex): the union of rings traced on imagery,
            # as lists of (lon, lat) points; the anchor element still supplies the tags
            rings = []
            for rl in spec["ring_ll"]:
                xs_, zs_ = project(np.array([q[0] for q in rl]), np.array([q[1] for q in rl]))
                rings.append(shapely.Polygon(np.column_stack([xs_, zs_])).buffer(0))
            g = shapely.union_all(rings)
        if spec.get("site_hull"):
            # a compound that OSM maps only in pieces (the shrine, a tower, stretches of wall): the hull of those pieces
            hp = [element_geom(ctx, oid)[0] for oid in spec["site_hull"]]
            hp = [q for q in hp if q is not None]
            if hp:
                g = shapely.union_all(hp).convex_hull.buffer(spec.get("hull_pad", 2.0))
        if spec.get("at") and g.geom_type == "Point":
            fg, _fid = footprint_at(ctx, g, reach=spec.get("at_reach", 14.0))
            if fg is not None:
                g = fg
        for u in spec.get("union_at", []):
            ug, _ = element_geom(ctx, u)
            if ug is not None and ug.geom_type == "Point":
                ug, _ = footprint_at(ctx, ug)
            if ug is not None and ug.geom_type in ("Polygon", "MultiPolygon"):
                g = shapely.union_all([g, ug])
        for u in spec.get("union", []):
            ug, _ = element_geom(ctx, u)
            if ug is not None and ug.geom_type in ("Polygon", "MultiPolygon"):
                g = shapely.union_all([g, ug])
        if key == "chennai_central":
            g = central_building(ctx, g)
        site = g
        # Central's footprint is the illustrated heritage block above, not the roof way it is placed by
        if r.get("building") and key != "chennai_central":
            bg, _ = element_geom(ctx, r["building"])
            if bg is not None:
                g = bg
        c = g.centroid if g.geom_type != "Point" else g
        lon, lat = unproject(c.x, c.y)
        rec = dict(key=key, title=spec.get("title", r["title"]), name=r.get("name", ""), name_ta=TA_OVERRIDE.get(key, (r.get("name_ta") or "").split(";")[0].strip()),
                   osm=r["osm"], model=key in MODELS and (MODEL_DIR / f"{key}.ts").exists(), camera=True, x=round(c.x, 1), z=round(c.y, 1),
                   lon=round(float(lon), 6), lat=round(float(lat), 6), ground=round(float(ctx.terrain_at(c.x, c.y)), 2))
        if g.geom_type in ("Polygon", "MultiPolygon"):
            Lh, W = rect_dims(g)
            rec.update(angle=round(principal_angle(g), 4), length=round(Lh, 1), width=round(W, 1), area=round(g.area), ring=ring_list(g))
            main = g if g.geom_type == "Polygon" else max(g.geoms, key=lambda q: q.area)
            if len(main.interiors):
                rec["holes"] = [[round(float(v), 1) for v in np.asarray(h.coords)[:-1].ravel()] for h in main.interiors]
            if g.geom_type == "MultiPolygon":
                rec["parts"] = [ring_list(q) for q in sorted(g.geoms, key=lambda q: -q.area)]
        elif g.geom_type in ("LineString", "MultiLineString"):
            line = g if g.geom_type == "LineString" else max(g.geoms, key=lambda q: q.length)
            cc = np.asarray(line.coords)
            rec.update(angle=round(math.atan2(cc[-1][1] - cc[0][1], cc[-1][0] - cc[0][0]), 4), length=round(line.length, 1),
                       line=[round(float(v), 1) for v in cc.ravel()])
        for k in ("height", "building:levels", "ele"):
            if k in tags:
                rec[k.replace(":", "_")] = tags[k]
        if spec.get("span"):
            rec["span"] = spec["span"]
        if g.geom_type in ("Polygon", "MultiPolygon", "LineString"):
            if key in FRONT_OVERRIDE:
                rec["front"] = FRONT_OVERRIDE[key]
            else:
                if roads is None:
                    roads = {}
                blk = Block(ctx, c.x - 400, c.y - 400, c.x + 400, c.y + 400, margin=0, with_points=False,
                            area_filter="AND false", line_filter="AND json_extract_string(t, '$.highway') IN ('trunk','primary','secondary')")
                lines = [w["_geom"] for w in blk.lines]
                if lines:
                    tree = shapely.STRtree(lines)
                    near = lines[tree.nearest(c)]
                    qq = near.interpolate(near.project(c))
                    dx, dz = qq.x - c.x, qq.y - c.y
                    nn = math.hypot(dx, dz) or 1.0
                    rec["front"] = [round(dx / nn, 3), round(dz / nn, 3)]
        if key == "fort_st_george" and g.geom_type in ("Polygon", "MultiPolygon"):
            zone = g.buffer(80)
            blk = Block(ctx, *zone.bounds, margin=0, with_points=False, area_filter="AND false",
                        line_filter="AND (json_extract_string(t, '$.barrier') = 'city_wall' OR json_extract_string(t, '$.historic') = 'citywalls')")
            walls = []
            for w in blk.lines:
                if zone.intersects(w["_geom"]):
                    ln = w["_geom"].simplify(0.5)
                    walls.append(dict(name=w["tags"].get("name", ""), pts=[round(float(v), 1) for v in np.asarray(ln.coords).ravel()]))
            # the ramparts are mapped as closed areas too
            for a in Block(ctx, *zone.bounds, margin=0, with_lines=False, with_points=False,
                           area_filter="AND (json_extract_string(t, '$.barrier') = 'city_wall' OR json_extract_string(t, '$.historic') = 'citywalls')").areas:
                if zone.intersects(a["geom"]):
                    ln = a["geom"].exterior.simplify(0.5) if a["geom"].geom_type == "Polygon" else None
                    if ln is not None:
                        walls.append(dict(name=a["tags"].get("name", ""), pts=[round(float(v), 1) for v in np.asarray(ln.coords).ravel()]))
            rec["walls"] = walls
        if rec["model"] and spec.get("clear_rock"):
            rocks = [shapely.Polygon(np.asarray(f["r"]).reshape(-1, 2)).buffer(0) for f in rec.get("features", []) if f["k"] == "rock" and f.get("r")]
            if rocks:
                spec = dict(spec, clear_feats=list(spec.get("clear_feats", [])))
                rec["_rock_wkb"] = shapely.to_wkb(shapely.union_all(rocks).buffer(3), hex=True)
        if rec["model"] and (spec.get("clear") or spec.get("clear_feats") or spec.get("clear_pts") or rec.get("_rock_wkb")):
            # no illustrated trees here: the model's walls, rock and open ground (metres around the site),
            # and strips along mapped parts such as a hill stairway (buffer, plus a wider circle at each end)
            zones = [g.buffer(spec["clear"])] if spec.get("clear") else []
            if rec.get("_rock_wkb"):
                zones.append(shapely.from_wkb(bytes.fromhex(rec["_rock_wkb"])))
            for oid, buf, end in spec.get("clear_feats", []):
                fg, ft = element_geom(ctx, oid)
                if fg is None:
                    continue
                if fg.geom_type == "LineString" and fg.is_closed and not ft.get("highway"):
                    fg = shapely.Polygon(fg.coords)
                # end == "fill": the whole outline with its holes filled (a racecourse ring and its infield)
                if end == "fill" and fg.geom_type in ("Polygon", "MultiPolygon"):
                    fg = shapely.union_all([shapely.Polygon(q.exterior) for q in getattr(fg, "geoms", [fg])])
                    end = 0
                zones.append(fg.buffer(buf))
                if end and fg.geom_type == "LineString":
                    zones += [shapely.Point(fg.coords[0]).buffer(end), shapely.Point(fg.coords[-1]).buffer(end)]
            # circles round places a model draws that the map does not have (lon, lat, radius in metres)
            for lon_, lat_, rad in spec.get("clear_pts", []):
                px, pz = project(lon_, lat_)
                zones.append(shapely.Point(float(px), float(pz)).buffer(rad))
            rec["_clear_wkb"] = shapely.to_wkb(shapely.union_all(zones), hex=True)
        if rec["model"] and spec.get("thin"):
            # keep only this share of the illustrated trees inside the site (temple gardens, not forests)
            tz = g
            if spec.get("thin_zone"):
                zg, _ = element_geom(ctx, spec["thin_zone"])
                if zg is not None and zg.geom_type == "LineString" and zg.is_closed:
                    tz = shapely.Polygon(zg.coords)
                elif zg is not None and zg.geom_type in ("Polygon", "MultiPolygon"):
                    tz = zg
            rec["_thin_wkb"] = shapely.to_wkb(tz, hex=True)
            rec["thin"] = spec["thin"]
        if rec["model"] and spec.get("cover") and g.geom_type in ("Polygon", "MultiPolygon"):
            # grounds the map gives no land cover (a zoo's visitor area): the tiles fill them with this class,
            # under any cover that is mapped
            rec["_cover_wkb"] = shapely.to_wkb(g, hex=True)
            rec["_cover_cls"] = spec["cover"]
        if spec.get("suppress") == "auto":
            spec = dict(spec, suppress="self" if (tags.get("building") and g.geom_type != "Point") else "inside")
        if spec.get("angle") is not None:
            rec["angle"] = round(spec["angle"], 4)
        if spec.get("front") is not None:
            rec["front"] = spec["front"]
        if spec.get("feat") is not None:
            rec["features"] = site_features(ctx, spec, g)
        if rec["model"] and spec.get("clear_kinds") and rec.get("features"):
            zs = []
            for f in rec["features"]:
                for kind, buf in spec["clear_kinds"]:
                    if f["k"] != kind:
                        continue
                    if f.get("r"):
                        zs.append(shapely.Polygon(np.asarray(f["r"]).reshape(-1, 2)).buffer(buf))
                    elif f.get("p"):
                        zs.append(shapely.Point(*f["p"]).buffer(buf))
                    elif f.get("l"):
                        zs.append(shapely.LineString(np.asarray(f["l"]).reshape(-1, 2)).buffer(buf))
            if zs:
                prev = [shapely.from_wkb(bytes.fromhex(rec["_clear_wkb"]))] if rec.get("_clear_wkb") else []
                rec["_clear_wkb"] = shapely.to_wkb(shapely.union_all(prev + zs), hex=True)
        if rec.get("features"):
            # named monuments, caves, shrines and statues inside a site get their own small labels up close
            seen_n, sub = {(rec.get("title") or "").lower(), (rec.get("name") or "").lower()}, []
            for f in rec["features"]:
                n = (f.get("n") or "").strip()
                n = SUB_NAME_FIX.get(n, n)
                tt = f.get("t") or {}
                famous = (f["k"] in SUB_KINDS and f["k"] != "point") or bool(tt.get("historic")) \
                    or tt.get("tourism") in ("attraction", "museum", "artwork", "viewpoint")
                if not n or n.lower() in seen_n or not famous or GENERIC_NAME.search(n):
                    continue
                cc = f.get("r") or f.get("l") or f.get("p")
                xs_, zs_ = cc[0::2], cc[1::2]
                fx, fz = sum(xs_) / len(xs_), sum(zs_) / len(zs_)
                if f.get("r") and not shapely.Polygon(np.asarray(f["r"]).reshape(-1, 2)).buffer(0).contains(shapely.Point(fx, fz)):
                    rp = shapely.Polygon(np.asarray(f["r"]).reshape(-1, 2)).buffer(0).representative_point()
                    fx, fz = rp.x, rp.y
                sub.append(dict(n=n, x=round(fx, 1), z=round(fz, 1), y=round(float(f.get("y", rec["ground"])), 1)))
                seen_n.add(n.lower())
            # labels for unnamed parts, named from another source (sub_add: OSM id and name)
            for sid, n in spec.get("sub_add", []):
                f = next((q for q in rec["features"] if q.get("id") == sid), None)
                if f is None or n.lower() in seen_n:
                    continue
                cc = f.get("r") or f.get("l") or f.get("p")
                if f.get("r"):
                    rp = shapely.Polygon(np.asarray(f["r"]).reshape(-1, 2)).buffer(0).representative_point()
                    fx, fz = rp.x, rp.y
                else:
                    fx, fz = sum(cc[0::2]) / len(cc[0::2]), sum(cc[1::2]) / len(cc[1::2])
                sub.append(dict(n=n, x=round(fx, 1), z=round(fz, 1), y=round(float(f.get("y", rec["ground"])), 1)))
                seen_n.add(n.lower())
            if sub:
                rec["sub"] = sub[:40]
        if spec.get("grid"):
            # terrain heights over the feature zone, for models on slopes and hills (kit.groundAt)
            step = float(spec["grid"])
            zb = list(g.buffer(spec.get("feat") or 0).bounds)
            # cover every collected feature too (the hill shrine and its stairway at Thirukazhukundram)
            for f in rec.get("features", []):
                cc = f.get("r") or f.get("l") or (f.get("p") or [])
                xs_, zs_ = cc[0::2], cc[1::2]
                if xs_:
                    zb = [min(zb[0], min(xs_) - step), min(zb[1], min(zs_) - step), max(zb[2], max(xs_) + step), max(zb[3], max(zs_) + step)]
            # but never further than grid_reach from the site (long walls of neighbouring campuses)
            rb = g.buffer(spec.get("grid_reach", 250)).bounds
            zb = [max(zb[0], rb[0]), max(zb[1], rb[1]), min(zb[2], rb[2]), min(zb[3], rb[3])]
            nx, nz = int(math.ceil((zb[2] - zb[0]) / step)) + 1, int(math.ceil((zb[3] - zb[1]) / step)) + 1
            xs, zs = zb[0] + np.arange(nx) * step, zb[1] + np.arange(nz) * step
            hs = [round(float(ctx.terrain_at(x, z)), 1) for z in zs for x in xs]
            rec["grid"] = dict(x0=round(zb[0], 1), z0=round(zb[1], 1), step=step, nx=nx, nz=nz, h=hs)
        bid_polys = []
        for bid in spec.get("supp_bids", []):
            row = ctx.con.execute(f"SELECT g FROM read_parquet('{PREP / 'buildings.parquet'}') WHERE id LIKE '{bid}%' LIMIT 1").fetchone()
            if row:
                bid_polys.append(shapely.from_wkb(bytes.fromhex(row[0])).buffer(0.3))
        if rec["model"] and (spec.get("suppress") == "ids" or (not spec.get("suppress") and (bid_polys or spec.get("supp_ids")))):
            polys = []
            for oid in spec.get("supp_ids", []):
                sg, _ = element_geom(ctx, oid)
                if sg is not None and sg.geom_type in ("Polygon", "MultiPolygon"):
                    polys.append(sg)
            if polys or bid_polys:
                rec["suppress"] = "self"
                rec["_supp_wkb"] = shapely.to_wkb(shapely.union_all(polys + bid_polys), hex=True)
        elif rec["model"] and spec.get("suppress"):
            rec["suppress"] = spec["suppress"]
            supp = g
            if spec["suppress"] == "inside" and g.geom_type in ("Polygon", "MultiPolygon"):
                supp = shapely.union_all([shapely.Polygon(p.exterior) for p in getattr(g, "geoms", [g])]).buffer(4)
            # parts outside the site that the model also builds (a pond mandapam across the street)
            for oid in spec.get("supp_extra", []):
                eg, _ = element_geom(ctx, oid)
                if eg is not None and eg.geom_type in ("Polygon", "MultiPolygon"):
                    supp = shapely.union_all([supp, eg.buffer(0.5)])
            # satellite footprints that are really trees or rock (centroid test for "inside", overlap for "self")
            if bid_polys:
                supp = shapely.union_all([supp] + bid_polys)
            rec["_supp_wkb"] = shapely.to_wkb(supp, hex=True)
        out.append(rec)
    return out


def dedupe_sub_labels(recs):
    titles = set()
    for r in recs:
        for t in (r.get("title") or "", r.get("name") or ""):
            t = t.lower().strip()
            if t:
                titles.add(t)
                titles.add(t.split(",")[0].strip())
    placed = []
    for r in recs:
        keep = []
        for sl in r.get("sub", []):
            n = sl["n"].lower()
            if n in titles or any(n == pn and math.hypot(sl["x"] - px, sl["z"] - pz) < 80 for pn, px, pz in placed):
                continue
            placed.append((n, sl["x"], sl["z"]))
            keep.append(sl)
        if keep:
            r["sub"] = keep
        else:
            r.pop("sub", None)
    return recs


def landmarks_for_ctx(recs):
    out = []
    for r in recs:
        r = dict(r)
        if r.get("_supp_wkb"):
            r["_supp"] = shapely.from_wkb(bytes.fromhex(r["_supp_wkb"]))
            shapely.prepare(r["_supp"])
        if r.get("_clear_wkb"):
            r["_clear"] = shapely.from_wkb(bytes.fromhex(r["_clear_wkb"]))
        if r.get("_thin_wkb"):
            r["_thin"] = shapely.from_wkb(bytes.fromhex(r["_thin_wkb"]))
        if r.get("_cover_wkb"):
            r["_cover"] = shapely.from_wkb(bytes.fromhex(r["_cover_wkb"]))
        out.append(r)
    return out


# ------------------------------------------------------------------ workers
CTX = None
LMS = None


def init_worker():
    global CTX, LMS
    os.nice(5)
    CTX = Context()
    LMS = landmarks_for_ctx(json.loads((PREP / "landmarks.json").read_text()))


def unit_job(args):
    """One level 1 tile and its sixteen level 0 tiles."""
    from tiles_far import build_far
    from tiles_l0 import Prepared, build_l0
    tx, tz, force = args
    done_path = DONE / f"u_{tx}_{tz}.json"
    if done_path.exists() and not force:
        return json.loads(done_path.read_text())
    t0 = time.time()
    x0, z0, x1, z1 = tile_box(1, tx, tz)
    box = shapely.box(x0, z0, x1, z1)
    res = {"unit": [tx, tz], "tiles": []}
    if not CTX.outline.intersects(box):
        done_path.write_text(json.dumps(res))
        return res
    blk = Block(CTX, x0, z0, x1, z1, margin=150.0)
    rows = load_buildings(CTX, x0, z0, x1, z1, margin=160.0)
    prep = Prepared(blk, rows)
    trees_l1 = []
    for j in range(4):
        for i in range(4):
            ttx, ttz = tx * 4 + i, tz * 4 + j
            r = build_l0(CTX, prep, ttx, ttz, LMS)
            if r is None:
                continue
            A, M, st = r
            land = st.get("buildings") is not None or "cover_cls" in A
            if not land and "coast" not in A:
                res["tiles"].append(dict(level=0, tx=ttx, tz=ttz, flags=2))
                continue
            gz, raw = write_tile(TILE_DIR / "0" / f"{ttx}_{ttz}.bin", A, M)
            res["tiles"].append(dict(level=0, tx=ttx, tz=ttz, bytes=gz, raw=raw, flags=1 | (4 if land else 0), stats=st))
            if "tree_attr" in A and len(A["tree_y"]):
                q = M["quant"]
                xz = A["tree_xz"].reshape(-1, 2) * q + M["origin"]
                attr = A["tree_attr"].reshape(-1, 4)
                y = A["tree_y"] * M["hq"]
                take = np.arange(len(y)) % 4 == 0
                take |= attr[:, 1] == 1
                trees_l1.append(np.column_stack([xz[take], attr[take], y[take]]))
    trees = np.concatenate(trees_l1) if trees_l1 else None
    r = build_far(CTX, 1, tx, tz, blk, rows, LMS, trees=trees)
    if r is not None:
        A, M, st = r
        gz, raw = write_tile(TILE_DIR / "1" / f"{tx}_{tz}.bin", A, M)
        res["tiles"].append(dict(level=1, tx=tx, tz=tz, bytes=gz, raw=raw, flags=1 | (4 if "cover_cls" in A else 0), stats=st))
    res["seconds"] = round(time.time() - t0, 1)
    done_path.write_text(json.dumps(res))
    return res


def far_job(args):
    from tiles_far import build_far
    level, tx, tz, force = args
    done_path = DONE / f"l{level}_{tx}_{tz}.json"
    if done_path.exists() and not force:
        return json.loads(done_path.read_text())
    t0 = time.time()
    x0, z0, x1, z1 = tile_box(level, tx, tz)
    res = {"far": [level, tx, tz], "tiles": []}
    if not CTX.outline.intersects(shapely.box(x0, z0, x1, z1)):
        done_path.write_text(json.dumps(res))
        return res
    hw = ("'motorway','trunk','primary','secondary','motorway_link','trunk_link','primary_link','secondary_link'" if level == 2
          else "'motorway','trunk','primary','motorway_link','trunk_link'")
    blk = Block(CTX, x0, z0, x1, z1, margin=200.0, with_points=False,
                area_filter="AND json_extract_string(t, '$.building') IS NULL",
                line_filter=f"""AND (json_extract_string(t, '$.highway') IN ({hw})
                                 OR json_extract_string(t, '$.railway') IN ('rail', 'light_rail', 'narrow_gauge')
                                 OR json_extract_string(t, '$.waterway') IN ('river', 'canal')
                                 OR json_extract_string(t, '$.aeroway') IN ('runway', 'taxiway'))""")
    rows = load_buildings(CTX, x0, z0, x1, z1, margin=LEVELS[level]["ter"][0])
    r = build_far(CTX, level, tx, tz, blk, rows, LMS)
    if r is not None:
        A, M, st = r
        gz, raw = write_tile(TILE_DIR / str(level) / f"{tx}_{tz}.bin", A, M)
        res["tiles"].append(dict(level=level, tx=tx, tz=tz, bytes=gz, raw=raw, flags=1 | (4 if "cover_cls" in A else 0), stats=st))
    res["seconds"] = round(time.time() - t0, 1)
    done_path.write_text(json.dumps(res))
    return res


# ------------------------------------------------------------------ index
CONTEXT_KINDS = {"water", "park", "area", "religious", "construction", "port", "fence", "rail", "path", "wood", "road", "wall",
                 "enclosure"}

# Each landmark's mapped parts and terrain grid live in public/data/lm/<key>.json, fetched only when
# the model loads. While phase 3 agents still read them from index.json, a copy stays in the index;
# set this to True to keep the index small (it is about 1.2 MB with the copy, about 0.2 MB without).
STRIP_DETAIL = True
DETAIL_KEYS = ("features", "grid")


def landmark_entry(r):
    rec = {k: v for k, v in r.items() if not k.startswith("_")}
    detail = {k: rec[k] for k in DETAIL_KEYS if k in rec}
    if detail:
        d = OUT / "lm"
        d.mkdir(parents=True, exist_ok=True)
        (d / f"{r['key']}.json").write_text(json.dumps(detail, ensure_ascii=False, separators=(",", ":")))
        rec["detail"] = f"lm/{r['key']}.json"
        # how far the model reaches from its centre (its parts), for deciding when to load it. Context
        # features (a river, a big park) only count up to 300 m past the site, or a river running
        # through the data would make a campus load from kilometres away.
        base = 0.5 * math.hypot(rec.get("length") or 80, rec.get("width") or rec.get("length") or 80)
        reach = 0.0
        for f in detail.get("features", []):
            cc = f.get("r") or f.get("l") or f.get("p") or []
            # roads and paths only place gates and walks on the site, so they never widen it
            cap = base if f["k"] in ("road", "path") else base + 300 if f["k"] in CONTEXT_KINDS else 1e9
            for i in range(0, len(cc) - 1, 2):
                reach = max(reach, min(cap, math.hypot(cc[i] - rec["x"], cc[i + 1] - rec["z"])))
        rec["reach"] = round(min(reach, 3500.0), 1)
        if STRIP_DETAIL:
            for k in DETAIL_KEYS:
                rec.pop(k, None)
    return rec


def write_index(ctx, recs):
    tiles = {lv: [] for lv in LEVELS}
    stats = {"buildings": 0, "trees_mapped": 0, "trees_illustrated": 0, "lamps_mapped": 0, "lamps_illustrated": 0, "bytes": 0}
    for p in sorted(DONE.glob("*.json")):
        for t in json.loads(p.read_text()).get("tiles", []):
            tiles[t["level"]].append([t["tx"], t["tz"], t.get("bytes", 0), t["flags"]])
            stats["bytes"] += t.get("bytes", 0)
            if t["level"] == 0 and t.get("stats"):
                for k in ("buildings", "trees_mapped", "trees_illustrated", "lamps_mapped", "lamps_illustrated"):
                    stats[k] += t["stats"].get(k, 0)
    land = ctx.land
    outline = []
    ol = ctx.outline.simplify(8.0)
    for p in getattr(ol, "geoms", [ol]):
        if p.geom_type != "Polygon" or p.area < 1e5:
            continue
        c = np.asarray(p.exterior.coords)
        h = ctx.terrain_at(c[:, 0], c[:, 1])
        sea = ~shapely.contains_xy(land.buffer(5), c[:, 0], c[:, 1])
        outline.append(dict(xz=[round(float(v), 1) for v in c.ravel()], y=[round(float(v), 2) for v in np.where(sea, 0.0, h)],
                            sea=[int(s) for s in sea]))
    bstats = json.loads((PREP / "buildings.stats.json").read_text())
    x0, z0, x1, z1 = ctx.outline.bounds
    index = dict(
        version=2, built=date.today().isoformat(), title="Chennai, Live",
        origin_utm=[421000, 1446000], crs="EPSG:32644 (UTM 44N), x east and z south of the origin",
        bounds=[round(v, 1) for v in (x0, z0, x1, z1)],
        levels=[dict(level=lv, size=LEVELS[lv]["size"], quant=LEVELS[lv]["quant"], tiles=sorted(tiles[lv])) for lv in LEVELS],
        hq=0.02, outline=outline, landmarks=[landmark_entry(r) for r in recs],
        counts=dict(buildings=stats["buildings"], heights=bstats, trees_mapped=stats["trees_mapped"],
                    trees_illustrated=stats["trees_illustrated"], lamps_mapped=stats["lamps_mapped"],
                    lamps_illustrated=stats["lamps_illustrated"], tile_bytes=stats["bytes"]),
        cover_classes=__import__("tiles_l0").COVER, ribbon_classes=__import__("tiles_far").RIBBON,
        sources=["OpenStreetMap contributors (ODbL)", "Overture Maps Foundation buildings (incl. Google Open Buildings and Microsoft ML footprints)",
                 "Google Open Buildings 2.5D Temporal heights, 2023 (CC BY 4.0)", "Mapzen Terrain Tiles via AWS Open Data (SRTM)",
                 "ESA WorldCover 2021 v200, modified Copernicus Sentinel data (CC BY 4.0)"],
    )
    write_json(OUT / "index.json", index, compact=True)
    log(f"index: {sum(len(v) for v in tiles.values())} tiles, {stats['bytes'] / 1e6:.1f} MB, {stats['buildings']:,} buildings at level 0")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--levels", default="3,2,1")
    ap.add_argument("--unit", default="")
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--index", action="store_true")
    ap.add_argument("--landmarks", action="store_true", help="rebuild the landmark records (and the index) only")
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--sites", default="", help="comma-separated landmark keys (or 'models'): rebuild only the tiles at those sites")
    args = ap.parse_args()
    DONE.mkdir(parents=True, exist_ok=True)
    ctx = Context()
    lm_path = PREP / "landmarks.json"
    if args.force or args.landmarks or not lm_path.exists():
        recs = dedupe_sub_labels(landmark_records(ctx))
        lm_path.write_text(json.dumps(recs))
        log(f"landmarks: {len(recs)} records ({sum(r['model'] for r in recs)} with models)")
    recs = json.loads(lm_path.read_text())
    if args.index or (args.landmarks and not args.sites):
        write_index(ctx, recs)
        return
    t0 = time.time()
    jobs_far, jobs_unit = [], []
    levels = [int(v) for v in args.levels.split(",") if v]
    for lv in (3, 2):
        if lv in levels:
            for tx, tz in tiles_over(lv, ctx.outline.bounds):
                if ctx.outline.intersects(shapely.box(*tile_box(lv, tx, tz))):
                    jobs_far.append((lv, tx, tz, args.force))
    if args.sites:
        # rebuild only the tiles at these landmark sites (all levels), e.g. after adding their models
        keys = set(args.sites.split(","))
        geoms = []
        for r in recs:
            if r["key"] in keys or (args.sites == "models" and r.get("model")):
                g = shapely.from_wkb(bytes.fromhex(r["_supp_wkb"])) if r.get("_supp_wkb") else shapely.Point(r["x"], r["z"]).buffer(60)
                if r.get("_clear_wkb"):
                    g = shapely.union_all([g, shapely.from_wkb(bytes.fromhex(r["_clear_wkb"]))])
                geoms.append(g.buffer(170))
        zone = shapely.union_all(geoms)
        jobs_far = [(lv, tx, tz, True) for lv in (3, 2) for tx, tz in tiles_over(lv, zone.bounds)
                    if zone.intersects(shapely.box(*tile_box(lv, tx, tz))) and ctx.outline.intersects(shapely.box(*tile_box(lv, tx, tz)))]
        jobs_unit = [(tx, tz, True) for tx, tz in tiles_over(1, zone.bounds)
                     if zone.intersects(shapely.box(*tile_box(1, tx, tz))) and ctx.outline.intersects(shapely.box(*tile_box(1, tx, tz)))]
    elif args.unit:
        tx, tz = (int(v) for v in args.unit.split(","))
        jobs_unit = [(tx, tz, True)]
        jobs_far = []
    elif 1 in levels:
        for tx, tz in tiles_over(1, ctx.outline.bounds):
            if ctx.outline.intersects(shapely.box(*tile_box(1, tx, tz))):
                jobs_unit.append((tx, tz, args.force))
        # densest first is not needed; go row by row so progress is easy to follow
    if args.limit:
        jobs_unit = jobs_unit[:args.limit]
    log(f"tiles: {len(jobs_far)} far tiles, {len(jobs_unit)} units with {args.workers} workers")
    done = 0
    with mp.get_context("spawn").Pool(args.workers, initializer=init_worker, maxtasksperchild=40) as pool:
        for res in pool.imap_unordered(far_job, jobs_far):
            done += 1
            log(f"far {res['far']}: {[(t['level'], t.get('bytes', 0), t.get('stats')) for t in res['tiles']]} {res.get('seconds', 0)}s")
        n = 0
        for res in pool.imap_unordered(unit_job, jobs_unit):
            n += 1
            nb = sum(t.get("stats", {}).get("buildings", 0) for t in res["tiles"] if t["level"] == 0)
            kb = sum(t.get("bytes", 0) for t in res["tiles"]) / 1e3
            if n % 5 == 0 or args.unit or len(jobs_unit) < 40:
                log(f"unit {n}/{len(jobs_unit)} {res['unit']}: {len(res['tiles'])} tiles, {nb} buildings, {kb:.0f} kB, "
                    f"{res.get('seconds', 0)}s (elapsed {time.time() - t0:.0f}s)")
    write_index(ctx, recs)


if __name__ == "__main__":
    main()

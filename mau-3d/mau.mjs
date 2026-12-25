export const MAU=[
 {id:'canh-cam',goc:'Great_Jones_Wingtip_kAqSg6EgG0I',rough:.5,marks:'B'},
 {id:'canh-hong',goc:'Great_Jones_Wingtip_j5NV8GRnitM',rough:.75,marks:'B'},
 {id:'canh-reu',goc:'Great_Jones_Wingtip_wxH3dbtlvBC',rough:.75,marks:'B'},
 {id:'luoi-xanh',goc:'Mens_RR_Moc_in_Navy_Suede_vmFfijhBzL3',rough:.8,marks:[{v:[90,15],z:2.3,r:[380,200,610,305],bright:120},{v:[-90,80],z:2.3,r:[132,186,166,212]},{v:[180,75],z:2.3,r:[312,128,376,174]}]},
 {id:'sen-hong',goc:'Chelsea_lo_fl_rdheel_zAQrnhlEfw8',rough:.6,marks:[{v:[90,15],z:2.3,r:[494,200,632,262]},{v:[90,172],z:2.3,r:[386,190,464,258]},{v:[90,172],z:2.3,r:[480,190,514,238]},{v:[90,50],z:2.3,r:[244,204,336,229]}]},
 {id:'linh-reu',goc:'Colton_Wntr_Chukka_y4jO0I8JQFW',rough:.55,marks:[{v:[90,50],z:2.3,r:[492,95,624,124]}]},
 {id:'go-mat',goc:'Sperry_TopSider_tNB9t6YBUf3',rough:.5,marks:[{v:[180,75],z:2.3,r:[284,212,340,271]},{v:[90,172],z:2.3,r:[438,204,498,262]}]},
];
const B=[{v:[90,20],r:[466,202,606,274]},{v:[90,172],r:[418,175,488,254]},{v:[90,172],r:[360,143,496,174]},{v:[90,172],r:[360,254,496,306]}];
for(const m of MAU)if(m.marks==='B')m.marks=B;

# Bouwt de winterescaperoom als HTML (index.html). render.js maakt er een PDF van.
import os
HERE = os.path.dirname(os.path.abspath(__file__))

CSS = """
@font-face{font-family:Fredoka;font-weight:600;src:url(fonts/fredoka600.ttf)}
@font-face{font-family:Fredoka;font-weight:700;src:url(fonts/fredoka700.ttf)}
@font-face{font-family:Nunito;font-weight:400;src:url(fonts/nunito400.ttf)}
@font-face{font-family:Nunito;font-weight:700;src:url(fonts/nunito700.ttf)}
@font-face{font-family:Nunito;font-weight:800;src:url(fonts/nunito800.ttf)}
@page{size:A4;margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:Nunito;color:#1d3557;font-size:13.5px}
.page{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;
  background:url(img/frame.jpg) center/100% 100% no-repeat}
.head{position:absolute;left:0;right:0;top:0;height:175px;background:url(img/header.jpg) center/cover;
  border-bottom:5px solid #cfe4f7;box-shadow:0 3px 8px rgba(0,0,0,.25)}
.tag{position:absolute;left:38px;top:8px;background:#f4f9ff;color:#1b4a7a;font:800 11px Nunito;
  padding:3px 10px;border-radius:5px;letter-spacing:.5px;text-transform:uppercase}
.title{position:absolute;left:36px;top:30px;font:700 44px/0.98 Fredoka;color:#fff;
  -webkit-text-stroke:5px #0d3a66;paint-order:stroke fill;text-shadow:3px 4px 0 #0d3a66;max-width:470px}
.title .y{color:#bfe3ff}
.sub{position:absolute;left:38px;bottom:12px;background:#0d3a66;color:#fff;font:800 12px Nunito;
  padding:4px 12px;border-radius:6px;border:2px solid #9cc8ee}
.mascot{position:absolute;right:150px;top:18px;height:140px}
.body{position:absolute;left:58px;right:58px;top:195px;bottom:58px;display:flex;flex-direction:column;gap:11px}
.card{background:rgba(255,255,255,.93);border:2px dashed #9cc0e2;border-radius:12px;padding:10px 14px;
  box-shadow:0 2px 6px rgba(20,60,110,.15);position:relative}
.bar{display:inline-block;background:#1e5f9e;color:#fff;font:800 14px Nunito;padding:4px 14px;
  border-radius:6px;margin:-2px 0 8px -4px;box-shadow:2px 2px 0 #0d3a66}
.bar.dk{background:#0d3a66}
.foot{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);background:#0d3a66;color:#fff;
  font:700 10.5px Nunito;padding:4px 16px;border-radius:6px;white-space:nowrap}
.pn{position:absolute;bottom:12px;right:34px;background:#fff;border:2px solid #0d3a66;border-radius:6px;
  font:800 12px Nunito;padding:2px 7px}
.box{display:inline-block;width:64px;height:40px;border:2px solid #9cc0e2;border-radius:8px;background:#fff}
.row{display:flex;gap:12px;align-items:center}
.sp{flex:1}
.lbl{font:800 11px Nunito;color:#1e5f9e;text-align:center;text-transform:uppercase}
.line{border-bottom:1.5px solid #9cc0e2;height:22px}
table{border-collapse:collapse;width:100%}
td,th{border:1.5px solid #b9d3ea;padding:4px 6px;height:26px;font-size:12.5px}
th{background:#e3f0fb;color:#0d3a66}
td:first-child{font-weight:800;color:#0d3a66;background:#f2f8fe}
.ic{position:absolute;right:12px;top:8px;height:62px}
.num{display:inline-flex;width:22px;height:22px;border-radius:5px;background:#1e5f9e;color:#fff;
  font:800 12px Nunito;align-items:center;justify-content:center;margin-right:8px}
.big{font:700 30px Fredoka;color:#0d3a66}
p{margin:0 0 6px}
"""

def page(n, tag, title, sub, mascot, body, foot=True):
    return f"""<div class="page"><div class="head"><div class="tag">{tag}</div>
<div class="title">{title}</div><div class="sub">{sub}</div>
<img class="mascot" src="img/png/{mascot}.png"></div>
<div class="body">{body}</div>
<div class="foot">Winterversie, gebaseerd op een escaperoom van www.meesterdanny.com</div><div class="pn">{n:02d}</div></div>"""

def card(bar, inner, dk=False, icon=None, style=""):
    ic = f'<img class="ic" src="img/png/{icon}.png">' if icon else ""
    return f'<div class="card" style="{style}">{ic}<div class="bar{" dk" if dk else ""}">{bar}</div>{inner}</div>'

def code(label="CODE"):
    return f'<div style="text-align:center"><div class="lbl">{label}</div><div class="box"></div></div>'

pages = []

# 1 COVER
pages.append("""<div class="page" style="background:url(img/cover.jpg) center/cover">
<div style="position:absolute;left:0;right:0;top:0;height:330px;background:linear-gradient(#0d3a66ee,#0d3a6600)"></div>
<div style="position:absolute;top:34px;width:100%;text-align:center">
<span class="tag" style="position:static">Winterescaperoom &nbsp;/&nbsp; groep 7-8</span>
<div class="title" style="position:static;max-width:none;font-size:64px;margin-top:14px">Het verdwenen<br><span class="y">sneeuwkristal</span></div>
<div class="sub" style="position:static;display:inline-block;margin-top:16px">ACHT MISSIES &nbsp;•&nbsp; ÉÉN KLUISCODE</div></div>
<div class="card" style="position:absolute;left:70px;right:70px;bottom:60px">
<div class="row"><b style="width:60px">Naam:</b><div class="line sp"></div></div>
<div class="row"><b style="width:60px">Team:</b><div class="line sp"></div><b>Groep:</b><div class="line" style="width:90px"></div></div></div>
<div class="pn">01</div></div>""")

# 2 INTRO
pages.append(page(2, "Start van het spel", "Alarm in<br><span class='y'>het IJspaleis</span>",
 "Lees samen het verhaal. Daarna start de klok!", "penguin_rope",
 card("NOODBERICHT UIT HET IJSPALEIS", """<img src="img/png/bear.png" style="float:right;height:150px;margin-left:10px">
<p style="font-size:15px">Het is bijna tijd voor het grote Winterfeest. De ijsbaan ligt klaar, maar het magische sneeuwkristal is verdwenen. Zonder dat kristal valt er geen sneeuw en kan het feest niet beginnen!</p>
<p style="font-size:15px">Bink, Pip, Moos en Jip hebben het kristal veilig opgeborgen. Iets té veilig: ze zijn de kluiscode vergeten. Gelukkig liggen er overal aanwijzingen. Over 60 minuten opent de IJskoningin het feest. Kunnen jullie het kristal op tijd terugvinden?</p>""", dk=True, style="min-height:215px")
 + card("Zo spelen jullie", """
<p><span class="num">1</span><b>Los de acht missies op.</b> Elke missie levert precies één cijfer op. Jullie kunnen de missies in elke volgorde maken.</p>
<p><span class="num">2</span><b>Gebruik de codekaart.</b> Schrijf elk cijfer bij het juiste missienummer, ook als jullie een missie overslaan.</p>
<p><span class="num">3</span><b>Zet de cijfers in de kluisvolgorde.</b> Op de ijskluis staat een laatste puzzel. Die vertelt in welke volgorde de acht cijfers horen.</p>
<p><span class="num">4</span><b>Laat de kluiscode controleren.</b> Lees de code in één keer voor aan je leerkracht. Lukt een missie niet? Vraag om het hintkaartje.</p>""")
 + card("Werk als team", """<p>Verdeel de missies en controleer elkaars antwoorden. Spreek af wie de gevonden cijfers noteert. Iedereen moet kunnen uitleggen hoe minstens één code is gevonden.</p>
<p><b>Spreek met je juf of meester af of je het mág verdelen.</b></p>""", dk=True)))

# 3 MISSIE 1
def bon(letter, naam, tekst, icon):
    return card(f"BON {letter} &nbsp;/&nbsp; {naam}", f"""<div class="row" style="align-items:flex-start"><div class="sp"><p>{tekst}</p><div class="line"></div><div class="line"></div></div>
<div style="text-align:center"><img src="img/png/{icon}.png" style="height:44px"><div class="lbl">Aantal</div><div class="box" style="width:90px"></div></div></div>""")
pages.append(page(3, "Missie 1", "Paniek in de<br><span class='y'>sneeuwbalfabriek</span>",
 "Productielijn • vier vermiste aantallen", "penguin",
 card("Pak de juiste aantallen van de lopende band", "<p>Vier productiebonnen zijn door elkaar geraakt. Reken per bon uit hoeveel sneeuwballen erop horen. Schrijf je berekeningen op.</p>", dk=True, icon="conveyor")
 + bon("A", "VORMLIJN", "Van de 240 sneeuwballen is 35% al gerold. Hoeveel sneeuwballen zijn al gerold?", "conveyor")
 + bon("B", "WACHTRIJ", "Van 192 sneeuwballen moet nog ⅝ worden gerold. Hoeveel sneeuwballen zijn dat?", "penguin")
 + bon("C", "TEMPOCONTROLE", "Zes pinguïns maken in 15 minuten 90 sneeuwballen. Alle pinguïns werken even snel. Hoeveel sneeuwballen maken vier pinguïns in 20 minuten?", "skater_odd1")
 + bon("D", "VERZENDING", "Een voorraad van 320 sneeuwballen neemt eerst met 25% toe. Daarna wordt 10% van de nieuwe voorraad verstuurd. Hoeveel sneeuwballen blijven er over?", "igloo")
 + card("Tel alle vier de aantallen bij elkaar op.", '<div class="row"><b>Totaal:</b><div class="line sp"></div>' + code("Code 1") + '</div><b>Laatste cijfer = code voor missie 1.</b>', dk=True)))

# 4 MISSIE 2
def grid(rows, cols):
    h = "<tr><th></th>" + "".join(f"<th>{c}</th>" for c in cols) + "</tr>"
    return "<table>" + h + "".join("<tr><td>" + r + "</td>" + "<td></td>" * len(cols) + "</tr>" for r in rows) + "</table>"
names = ["Bink", "Pip", "Moos", "Jip"]; extra = ["Bezem", "Hoed", "Knopen", "Wortel"]; kleur = ["Rood", "Groen", "Blauw", "Zilver"]
clues = ["De sneeuwpop van Bink heeft een bezem.", "De hoed hoort bij de groene sjaal.", "Pip heeft de hoed gebruikt.",
         "Moos gebruikt een zilveren sjaal.", "De sneeuwpop met de knopen heeft een zilveren sjaal.", "De bezem hoort niet bij de rode sjaal."]
tags = "".join(f'<div class="card" style="padding:4px 10px;display:flex;align-items:center;gap:8px"><img src="img/png/{a}.png" style="height:30px"><b class="sp">{n}</b><b class="big" style="font-size:20px">{c}</b></div>'
               for n, a, c in [("Bink", "penguin", 2), ("Pip", "fox", 4), ("Moos", "bear", 7), ("Jip", "owl", 5)])
pages.append(page(4, "Missie 2", "De vergeetachtige<br><span class='y'>poolvriendjes</span>",
 "Sneeuwpoppenwedstrijd • een rode sjaal zonder naam", "fox",
 card("Wie bouwde welke sneeuwpop?", "<p style='margin-right:70px'>Elk poolvriendje heeft een sneeuwpop gebouwd, met een eigen extraatje en een sjaal in een eigen kleur. Zet een vinkje bij wat klopt en een kruisje bij wat niet kan.</p>", icon="snowman")
 + card("Zes aanwijzingen bij de sneeuwpoppen", "".join(f'<p><span class="num">{i+1}</span>{c}</p>' for i, c in enumerate(clues)), dk=True)
 + '<div class="row" style="align-items:stretch">' + card("Vriendje × extraatje", grid(names, extra), style="flex:1") + card("Vriendje × sjaal", grid(names, kleur), style="flex:1") + "</div>"
 + '<div class="row" style="align-items:stretch">' + card("Extraatje × sjaal", grid(extra, kleur), style="flex:1")
 + card("Wie heeft de rode sjaal?", "<p>Zoek het juiste vriendje op. Het cijfer op het naamkaartje is jullie code.</p><div style='display:grid;grid-template-columns:1fr 1fr;gap:6px'>" + tags + "</div>", style="flex:1") + "</div>"
 + card("Noteer jullie vondst op de codekaart.", '<div class="row"><b>De rode sjaal hoort bij de sneeuwpop van</b><div class="line sp"></div>' + code("Code 2") + "</div>", dk=True)))

# 5 MISSIE 3
abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
def letters(seq, bg, fg):
    return '<div style="display:flex;gap:2px">' + "".join(f'<div style="width:18px;height:24px;background:{bg};color:{fg};border-radius:3px;font:800 12px Nunito;display:flex;align-items:center;justify-content:center">{c}</div>' for c in seq) + "</div>"
words = [3, 6, 2, 3]
answer_boxes = '<div style="display:flex;gap:18px">' + "".join('<div style="display:flex;gap:3px">' + '<div class="box" style="width:30px;height:38px"></div>' * w + "</div>" for w in words) + "</div>"
pages.append(page(5, "Missie 3", "Het geheime<br><span class='y'>winterbericht</span>", "Decodeer het briefje van Bink.", "penguin",
 card("BINKS BRIEFJE &nbsp;/&nbsp; VERTROUWELIJK", '<div style="font:700 40px Fredoka;color:#1e5f9e;letter-spacing:3px;margin:8px 0">KHW FLMIHU LV CHV</div><b>Van Bink de pinguïn</b>', dk=True, icon="penguin", style="padding-bottom:16px")
 + card("De decodermachine", "<p>Zoek elke blauwe letter hieronder. Lees de groene letter recht erboven.</p><div class='lbl' style='text-align:left'>Groen / oorspronkelijke letters</div>"
        + letters(abc, "#dff2e3", "#1c6b38") + "<div style='height:8px'></div><div class='lbl' style='text-align:left'>Blauw / versleutelde letters</div>" + letters(abc[3:] + abc[:3], "#1e5f9e", "#fff")
        + "<p style='margin-top:10px'><b>Voorbeeld: de blauwe K wordt de groene H.</b><br>Laat de spaties tussen de woorden staan.</p>", icon="crystal")
 + card("Wat staat er op het briefje?", answer_boxes, style="padding-bottom:18px")
 + card("CODECIJFER", '<div class="row"><b class="sp">Schrijf het cijfer op je codekaart.</b>' + code("Code 3") + "</div>", dk=True)))

# 6 MISSIE 4
G = ["KMPZWXA", "IUSYQNL", "OTDTFRJ", "VAHRBMU", "CSKEZIG", "*QWNOYT", "GBLVKCH"]
cells = ""
for r, row in enumerate(G):
    for c, ch in enumerate(row):
        inner = '<img src="img/png/dogsled.png" style="width:56px"><div style="font:800 9px Nunito">START</div>' if ch == "*" else f'<div style="width:30px;height:30px;border-radius:50%;background:#fff;border:2px solid #1e5f9e;font:800 15px Nunito;display:flex;align-items:center;justify-content:center">{ch}</div>'
        cells += f'<div style="border:1px solid rgba(13,58,102,.35);display:flex;flex-direction:column;align-items:center;justify-content:center">{inner}</div>'
route = "".join(f'<div class="card" style="padding:6px 10px;display:flex;justify-content:space-between;font:800 22px Fredoka;background:#1e5f9e;color:#fff;border:none"><small style="font-size:11px">{i}</small>{a} &nbsp;{n}</div>'
                for i, (a, n) in enumerate([("↑", 4), ("→", 2), ("↓", 1), ("→", 3), ("↓", 2), ("←", 2)], 1))
pages.append(page(6, "Missie 4", "Verdwaald op<br><span class='y'>de ijsvlakte</span>", "Volg de route en lees de geheime boodschap.", "fox_map",
 card("De hondenslee staat klaar. Maar waar moeten jullie heen?", "<p>Begin bij de hondenslee. Volg de pijlen van boven naar beneden. Loop telkens het aangegeven aantal vakken, ook over ijs. Noteer alleen de letter van het vak waar je stopt.</p>", dk=True)
 + '<div class="row" style="align-items:stretch">'
 + f'<div style="flex:1;aspect-ratio:1;display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:repeat(7,1fr);background:url(img/icefield.jpg) center/cover;border:4px solid #cfe4f7;border-radius:10px;overflow:hidden">{cells}</div>'
 + f'<div style="width:120px;display:flex;flex-direction:column;gap:7px"><div class="bar dk" style="margin:0">ROUTEKAART</div>{route}</div></div>'
 + card("Schrijf de zes letters op volgorde.", '<div class="row">' + "".join('<div class="box" style="width:46px;height:46px"></div>' for _ in range(6)) + '<div class="sp"></div>' + code("Codecijfer") + "</div><p>Lees de letters als een korte boodschap.</p>")))

# 7 MISSIE 5
def sym(s): return f'<img src="img/png/{s}.png" style="height:70px">'
def op(o): return f'<span class="big" style="margin:0 6px">{o}</span>'
def eq(i, parts, res, label, last=False):
    return card(f"Regel {i}", f'<div class="row"><div class="row sp" style="gap:2px">{parts}{op("=")}<span class="big" style="width:50px">{res}</span></div><div style="width:170px;border-left:2px solid #b9d3ea;padding-left:10px"><b>{label}</b><div class="line"></div></div></div>', dk=last)
pages.append(page(7, "Missie 5", "De mysterieuze<br><span class='y'>winterformule</span>", "Waarden ontcijferen", "bear",
 card("Het rekenbord van de poolvriendjes", "<p>Elk symbool heeft steeds dezelfde waarde. Gebruik de eerste drie regels om de waarden te vinden. Reken daarna de laatste regel uit.</p>", dk=True)
 + eq(1, sym("mitten") + op("+") + sym("mitten") + op("+") + sym("mitten"), 36, "Waarde van de want")
 + eq(2, sym("mitten") + op("+") + sym("snowman") + op("+") + sym("snowman"), 28, "Waarde van de sneeuwpop")
 + eq(3, sym("snowman") + op("+") + sym("scarf") + op("+") + sym("scarf"), 18, "Waarde van de sjaal")
 + eq(4, sym("snowman") + op("+") + sym("mitten") + op("×") + sym("scarf"), "?", "Uitkomst van de formule", True)
 + card("Klad", '<div class="line"></div>')
 + card("Noteer jullie codecijfer", '<div class="row"><p class="sp">Het laatste cijfer van de uitkomst van regel 4 is jullie codecijfer.</p>' + code() + "</div>", dk=True)))

# 8 MISSIE 6
def who(n, a, t): return f'<div class="card" style="flex:1;display:flex;gap:10px;align-items:center"><img src="img/png/{a}.png" style="height:80px"><div><div class="bar" style="margin:0 0 6px">{n}</div><p>{t}</p></div></div>'
pages.append(page(8, "Missie 6", "Wie liegt<br><span class='y'>er?</span>", "Verklaringen onderzoeken", "owl",
 card("Vier poolvriendjes, één ware uitspraak", "<p>De sleutel van de kluis ligt in één van vier genummerde iglo's. Precies één van de uitspraken hieronder is waar.</p>", dk=True)
 + '<div class="row">' + who("Bink", "penguin", "De sleutel ligt in iglo 1 of 2.") + who("Pip", "fox", "De sleutel ligt in iglo 2.") + "</div>"
 + '<div class="row">' + who("Moos", "bear", "De sleutel ligt niet in iglo 4.") + who("Jip", "owl", "De sleutel ligt in iglo 1.") + "</div>"
 + '<div class="row" style="justify-content:space-around">' + "".join(f'<div style="text-align:center"><img src="img/png/igloo.png" style="height:60px"><div class="num" style="margin:0">{i}</div></div>' for i in range(1, 5)) + "</div>"
 + card("Test alle iglo's", "<p>Stel dat de sleutel in iglo 1 ligt. Welke uitspraken zijn dan waar? Zet een vinkje bij waar en een kruisje bij niet waar. Herhaal voor alle iglo's.</p>"
        + grid(["Iglo 1", "Iglo 2", "Iglo 3", "Iglo 4"], ["Bink", "Pip", "Moos", "Jip", "Aantal waar"]))
 + card("Vind de sleutel", '<div class="row"><p class="sp">Welke iglo past bij precies één ware uitspraak? Het nummer van die iglo is jullie codecijfer.</p>' + code() + "</div>", dk=True)))

# 9 MISSIE 7
def zq(l, t, s): return f'<div class="card" style="flex:1;padding:6px 8px"><div class="row" style="gap:6px"><span class="num">{l}</span><b class="sp">{t}</b><div class="box" style="width:34px;height:30px"></div></div><small>{s}</small></div>'
pages.append(page(9, "Missie 7", "Chaos op<br><span class='y'>de ijsbaan</span>", "Vind de voorwerpen en kraak het codecijfer", "skater_odd2",
 card("Wat een drukte!", "<p>Op de ijsbaan is het een flinke chaos. Zoek in de grote plaat en tel elk gevonden figuurtje of voorwerp één keer. Kijk bij de schaatsers goed naar de kleur van beide wanten.</p>", dk=True)
 + '<img src="img/zoekplaat.jpg" style="height:500px;align-self:center;border:4px solid #cfe4f7;border-radius:10px">'
 + '<div class="row" style="gap:6px">' + zq("A", "Schaatsers", "met twee verschillende wanten") + zq("B", "Sneeuwpoppen", "met een hoge hoed") + zq("C", "Sleetjes", "die zijn omgevallen") + zq("D", "Mutsen", "met een blauwe pompon") + "</div>"
 + card("(A + B) × C − D = ?", '<div class="row"><div class="line sp"></div><b>Laatste cijfer = jullie code.</b>' + code() + "</div>")))

# 10 MISSIE 8
def snoer(l, nums):
    bulbs = "".join(f'<div style="text-align:center"><div style="width:10px;height:8px;background:#9aa9b8;margin:0 auto;border-radius:2px"></div><div style="width:44px;height:48px;border-radius:50% 50% 45% 45%;background:radial-gradient(circle at 40% 35%,#fff,#d9efff);border:2px solid #7fb4e0;display:flex;align-items:center;justify-content:center;font:800 15px Nunito">{n if n != "_" else "___"}</div></div>' for n in nums)
    return card(f"Snoer {l}", f'<div style="position:relative"><div style="position:absolute;top:2px;left:0;right:0;border-top:3px solid #0d3a66"></div><div style="display:flex;justify-content:space-around">{bulbs}</div></div>')
pages.append(page(10, "Missie 8 / getallenpatronen", "De kapotte<br><span class='y'>ijsbaanverlichting</span>", "IJsbaan • onderhoudsluik 08", "penguin_hang",
 card("Storingsmelding", "<p>De pinguïns hebben vier lichtsnoeren rond de ijsbaan verkeerd aangesloten. Ontdek per snoer het patroon en schrijf het ontbrekende getal in het lege lampje.</p>", dk=True)
 + snoer("A", [3, 6, 12, 24, "_", 96]) + snoer("B", [2, 6, 12, 20, "_", 42]) + snoer("C", [36, 25, 16, 9, 4, "_", 0]) + snoer("D", [10, 17, 15, 22, 20, 27, "_", 32])
 + card("Maak het laatste codecijfer", '<p>Tel de vier ingevulde getallen op. Het laatste cijfer van die som is de code voor missie 8.</p><div class="row"><b>Som:</b><div class="line sp"></div>' + code("Cijfer missie 8") + "</div>", dk=True)))

# 11 FINALE
eight = lambda lab: '<div class="row" style="justify-content:space-between">' + "".join(f'<div style="text-align:center"><div class="lbl">{i if lab else "&nbsp;"}</div><div class="box" style="width:52px"></div></div>' for i in range(1, 9)) + "</div>"
rules = ["Missie 4 staat helemaal vooraan.", "Missie 1 komt direct na missie 4.", "Missie 7 komt direct vóór missie 3.", "Missie 3 komt direct vóór missie 8.",
         "Missie 2 komt direct vóór missie 6.", "Missie 5 staat helemaal achteraan.", "Missie 8 komt ergens vóór missie 2."]
pages.append(page(11, "Finale / codekaart", "De<br><span class='y'>ijskluis</span>", "Het sneeuwkristal zit achter deze deur.", "group",
 card("1 &nbsp;Verzamel alle cijfers", '<div class="row"><b>Team:</b><div class="line sp"></div></div><p>Schrijf elk gevonden cijfer onder het juiste missienummer.</p>' + eight(True))
 + card("2 &nbsp;Kraak de volgorde", '<div class="row" style="align-items:flex-start"><div class="sp"><p>Gebruik elk missienummer één keer. Bepaal de volgorde met de aanwijzingen.</p><ul style="margin:0;padding-left:18px;line-height:1.6">' + "".join(f"<li>{r}</li>" for r in rules)
        + '</ul></div><img src="img/png/vault.png" style="height:150px"></div><b>Volgorde van de missienummers:</b>' + eight(False), dk=True)
 + card("3 &nbsp;Voer de kluiscode in", "<p>Zoek bij elk missienummer uit stap 2 het cijfer van die missie op in stap 1. Schrijf de cijfers in die nieuwe volgorde.</p>" + eight(False)
        + '<div class="bar dk" style="margin:12px 0 0">Klaar? Laat de acht cijfers aan je leerkracht zien.</div>')))

# 12 HINTKAARTJES
hints = [("Missie 1 | Sneeuwbalfabriek", "Bij bon C: zoek eerst hoeveel sneeuwballen één pinguïn in één minuut maakt. Bij bon D: bereken de 10% pas ná de toename."),
         ("Missie 2 | Poolvriendjes", "Verbind eerst de hoed met groen en de knopen met zilver. Kijk daarna welke kleuren voor de bezem overblijven."),
         ("Missie 3 | Winterbericht", "Zoek de blauwe letter K op de decoder. Lees de groene letter die erbij hoort."),
         ("Missie 4 | IJsvlakte", "Begin bij de hondenslee. Noteer pas een letter als je álle vakken van die ene pijl hebt afgelegd."),
         ("Missie 5 | Winterformule", "Los van boven naar beneden telkens één nieuw symbool op. In de eindsom gaat vermenigvuldigen vóór optellen."),
         ("Missie 6 | Wie liegt er?", "Doe alsof de sleutel in iglo 1 ligt. Welke uitspraken zijn dan waar? Herhaal dat voor elke iglo."),
         ("Missie 7 | Chaos op de ijsbaan", "Verdeel de plaat denkbeeldig in vier stukken. Tel per soort en noteer alleen wat precies bij de omschrijving past."),
         ("Missie 8 | IJsbaanverlichting", "Bekijk één snoer tegelijk. Let op: veranderen de verschillen, herhalen ze zich of wordt er vermenigvuldigd?")]
hc = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;flex:1">' + "".join(card(t, f"<p style='font-size:15px'>{h}</p>", style="border-style:dashed;border-width:2.5px") for t, h in hints) + "</div>"
pages.append(page(12, "Optioneel spelmateriaal", "De geheime<br><span class='y'>hintkaartjes</span>", "Knip langs de stippellijnen. Geef per keer één kaartje. ✂", "penguin_hang", hc))

# 13 DIPLOMA
pages.append(page(13, "Missie geslaagd", "Winterfeest<br><span class='y'>gered!</span>", "Officieel diploma van het IJspaleis", "crystal",
 card("BEWIJS VAN BUITENGEWOON SPEURWERK", """<div style="text-align:center;padding:10px 20px">
<img src="img/png/group.png" style="width:78%"><div style="font:700 34px Fredoka;color:#1e5f9e;margin:10px 0 20px">Dit diploma is voor</div>
<div class="line" style="margin:0 60px 26px"></div>
<p style="font-size:16px">Jullie kraakten acht missies én de ijskluis en vonden het magische sneeuwkristal terug. Het kan weer sneeuwen!</p>
<div style="font:700 26px Fredoka;color:#0d3a66;margin:20px 0 40px">Het Winterfeest kan beginnen!</div>
<img src="img/png/crystal.png" style="height:90px"></div>
<div class="row" style="padding:0 20px 10px"><div class="sp"><div class="line"></div><b>Datum</b></div><div style="width:60px"></div><div class="sp"><div class="line"></div><b>Handtekening of stempel</b></div></div>""", style="flex:1")))

# 14 LEERKRACHT
pages.append(page(14, "Voor de leerkracht", "Zo begeleid je<br><span class='y'>de escaperoom</span>", "Groep 7/8 • 45-60 minuten • teams van 3-4", "owl",
 card("1 | Voorbereiden (5 minuten vóór de les)", "<p>Print per team pagina 2 t/m 11. De cover is optioneel. Knip de hintkaartjes op pagina 12 uit of houd het blad zelf bij de hand. Houd pagina 15-16 apart: daarop staan de antwoorden. Leg potloden klaar; een echte kluis is niet nodig. Print missie 7 in kleur: de kleuren horen bij de opdracht.</p>", dk=True)
 + card("2 | Openen en spelen (35-45 minuten)", "<p>Lees het noodbericht voor en zet een zichtbare timer. Laat teams de missies verdelen, elkaars antwoorden controleren en terugkoppelen. Een missie mag worden overgeslagen en later opnieuw worden opgepakt. Geef pas een hint als een team kan vertellen wat het al heeft geprobeerd.</p><p><b>Let op: als groepjes missies verdelen, gaat het een stuk sneller. Je kunt er ook voor kiezen om alle missies gezamenlijk te laten maken.</b></p>", dk=True)
 + card("3 | Finale en afsluiting (8-12 minuten)", "<p>Laat de teams op de codekaart eerst de acht missiecijfers invullen en daarna de volgordepuzzel maken. Controleer 34264538 zonder het goede antwoord hardop te noemen. Geef bij een fout alleen terug: klopt een missiecijfer niet, of klopt de volgorde niet? Geef daarna het diploma (pagina 13) en bespreek welke strategie een team hielp.</p>", dk=True)
 + card("Differentiëren en tijd bewaken", "<p>Meer steun: laat het team samen aan missie 2 beginnen of geef meteen één hintkaartje. Extra uitdaging: laat een team bewijzen dat de kluisvolgorde vastligt, of een eigen vijfde lichtsnoer ontwerpen.</p><p>Krap in tijd? Geef teams elk vier missies en laat twee teams halverwege codes uitwisselen. Zorg dat elk team de finale zelf oplost.</p>")))

# 15-16 ANTWOORDEN
pages.append(page(15, "Voor de leerkracht", "<span class='y'>Antwoordmodel</span>", "Missies 1 t/m 4", "penguin",
 card("1 | Paniek in de sneeuwbalfabriek", "<p>A. 0,35 × 240 = 84. B. 192 ÷ 8 × 5 = 120.<br>C. 90 ÷ 6 ÷ 15 = 1 sneeuwbal per pinguïn per minuut. 4 × 20 × 1 = 80.<br>D. 320 × 1,25 = 400. Daarvan blijft 90% over: 360.<br>84 + 120 + 80 + 360 = 644. <b>Codecijfer: 4.</b></p>")
 + card("2 | De vergeetachtige poolvriendjes", "<p>Bink: bezem, blauw. Pip: hoed, groen. Moos: knopen, zilver. Jip: wortelneus, rood.<br>De hoed hoort bij groen, de knopen bij zilver. De bezem is niet rood en dus blauw. Rood blijft over voor de wortelneus van Jip. <b>Codecijfer: 5.</b></p>")
 + card("3 | Het geheime winterbericht", "<p>KHW FLMIHU LV CHV → HET CIJFER IS ZES.<br>Lees van blauw (geheim) naar groen (oorspronkelijk). Bijvoorbeeld K → H, H → E en W → T. <b>Codecijfer: 6.</b></p>")
 + card("4 | Verdwaald op de ijsvlakte", "<p>Start (rij 6, kolom 1). Eindpunten (rij, kolom):<br>(2,1) I • (2,3) S • (3,3) D • (3,6) R • (5,6) I • (5,4) E.<br>IS DRIE. <b>Codecijfer: 3.</b></p>")
 + card("Tussenstand voor de leerkracht", "<b>Missie 1 → 4 &nbsp;&nbsp; Missie 2 → 5 &nbsp;&nbsp; Missie 3 → 6 &nbsp;&nbsp; Missie 4 → 3</b>", dk=True)))
pages.append(page(16, "Voor de leerkracht", "<span class='y'>Antwoordmodel</span>", "Missies 5 t/m 8 en de eindcode", "penguin",
 card("5 | De mysterieuze winterformule", "<p>Want = 36 ÷ 3 = 12. Sneeuwpop = (28 − 12) ÷ 2 = 8. Sjaal = (18 − 8) ÷ 2 = 5.<br>Eerst vermenigvuldigen: 8 + 12 × 5 = 8 + 60 = 68. <b>Codecijfer: 8.</b></p>")
 + card("6 | Wie liegt er?", "<p>Iglo 1: Bink, Moos en Jip hebben gelijk. Iglo 2: Bink, Pip en Moos. Iglo 3: alleen Moos. Iglo 4: niemand. <b>Codecijfer: 3.</b></p>")
 + card("7 | Chaos op de ijsbaan", "<p>3 schaatsers met verschillende wanten (pinguïn links, poolvos in het midden, pinguïn rechts), 5 sneeuwpoppen met een hoge hoed, 2 omgevallen sleetjes, 4 mutsen met een blauwe pompon.<br>(3 + 5) × 2 − 4 = 12. <b>Codecijfer: 2.</b><br>Afleiders: de ijsbeer heeft twee gelijke wanten, 2 sneeuwpoppen hebben geen hoed, de hondenslee staat rechtop en 3 mutsen hebben een gele pompon.</p>")
 + card("8 | De kapotte ijsbaanverlichting", "<p>A: verdubbelen → 48. B: sprongen +4, +6, +8, +10, +12 → 30.<br>C: kwadraten van 6 t/m 0 → 1. D: om en om +7 en −2 → 25.<br>48 + 30 + 1 + 25 = 104. <b>Codecijfer: 4.</b></p>")
 + card("De ijskluis", '<p><b>Missievolgorde: 4 • 1 • 7 • 3 • 8 • 2 • 6 • 5</b><br>Start met 4-1. Dan volgt 7-3-8, nog vóór 2-6. Missie 5 sluit af.</p><div style="background:#0d3a66;color:#fff;text-align:center;font:700 46px Fredoka;letter-spacing:6px;border-radius:10px;padding:8px">34264538</div>', dk=True)))

html = f"<!DOCTYPE html><html lang='nl'><head><meta charset='utf-8'><title>Het verdwenen sneeuwkristal</title><style>{CSS}</style></head><body>{''.join(pages)}</body></html>"
open(os.path.join(HERE, "index.html"), "w", encoding="utf-8").write(html)
print(len(pages), "pagina's")

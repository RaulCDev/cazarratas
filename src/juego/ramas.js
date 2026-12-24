// The skill tree as data: 19 branches of about 30 skills each. No logic here; logica.js turns every line into nodes.
//
//   id | parent | max | effects | English name | Spanish name | cost (optional: "sN" = N seals, "base^growth" = coins)
//   ?id | parent | max | cost | effects ; English ; Spanish | effects ; English ; Spanish ...
//
// Lines starting with "?" are choices: they lead nowhere else, only ONE of their options is active, and the player can
// switch between them for free at any time. The level is shared by all the options, so changing your mind never costs anything.
// Effects: "stat*f" multiplies by f per level, "stat+v" adds v per level. Costs left out grow with the depth in the branch.

// key: [icon, English, Spanish, log10 of the first cost, sector where it appears, "weapon" gives a new weapon]
export const RAMAS = {
  fuerza: ['brazo', 'Strength', 'Fuerza', 0.9, 0], pulso: ['mano', 'Precision', 'Pulso', 2.2, 0], gremio: ['moneda', 'Guild', 'Gremio', 1.48, 0], gatos: ['gato', 'Cat', 'Gato', 1.78, 0, 1], cebo: ['tunel', 'Bait', 'Cebo', 1.78, 0],
  veneno: ['frasco', 'Poison', 'Veneno', 2.95, 1, 1], ballesta: ['ballesta', 'Crossbow', 'Ballesta', 3.5, 1, 1], cepos: ['trampa', 'Traps', 'Cepos', 3.4, 1, 1],
  doctrina: ['libro', 'Doctrine', 'Doctrina', 3.8, 2], cuervos: ['cuervo', 'Crows', 'Cuervos', 5, 2, 1], barril: ['barril', 'Powder', 'Pólvora', 5.6, 2, 1],
  incienso: ['incensario', 'Censers', 'Incensarios', 6.6, 3, 1], tormenta: ['centella', 'Storm', 'Tormenta', 7.6, 3, 1],
  fuego: ['fuego', 'Fire', 'Fuego', 8.6, 4, 1], automatas: ['engranaje', 'Automatons', 'Autómatas', 9.2, 4, 1],
  escarcha: ['copo', 'Frost', 'Escarcha', 10.2, 5, 1], campanas: ['campana', 'Bell', 'Campana', 10.8, 5, 1],
  festin: ['queso', 'Cursed Cheese', 'Queso maldito', 11.4, 6, 1], torres: ['torre', 'Turrets', 'Torretas', 12.4, 7, 1],
};

export const TEXTO = {
  fuerza: `
brazo | mazo | 10 | brazo+1 | Steady Arm | Brazo firme | 8^1.7
ancho | brazo | 8 | ancho+1 | Wide Swing | Golpe ancho | 250^4
hierro | brazo | 200 | dano*1.35 | Tempered Iron | Temple de hierro | 250^2.7
martillo | hierro | 3 | dano*4 | Bishop's Hammer | Martillo de obispo | s2
fu1 | brazo | 5 | dMazo*1.15 | Heavy Head | Cabeza pesada
fu2 | fu1 | 5 | dMazo*1.15 | Lead Core | Alma de plomo
fu3 | fu2 | 5 | dMazo*1.15 | Studded Face | Cara claveteada
fu4 | fu3 | 5 | dMazo*1.15 | Butcher's Grip | Puño de carnicero
fu5 | fu4 | 200 | dMazo*1.08 | Mallet Mastery | Maestría del mazo
fu6 | ancho | 5 | rMazo+0.08 | Long Handle | Mango largo
fu7 | fu6 | 4 | ondaMazo+0.15 | Shockwave | Onda de choque
fu8 | fu7 | 4 | ondaMazo+0.2 | Cracked Paving | Suelo quebrado
fu9 | fu7 | 5 | sismo+1 | Quake | Sismo
fu10 | fu9 | 3 | para.golpe+0.15 | Ringing Skulls | Cráneos que pitan
fu11 | fu2 | 5 | remate+0.04 | Mercy Blow | Golpe de gracia
fu12 | fu11 | 5 | jefe.golpe+0.4 | Crown Breaker | Rompecoronas
fu13 | fu6 | 5 | vuelo+0.5 | Fly Swatter | Matamoscas
fu14 | fu13 | 4 | esp.golpe+0.35 | Trophy Hunter | Cazador de trofeos
fu15 | fu4 | 3 | dMazo*1.4 | Executioner | Verdugo | s2
?fuA | fu1 | 3 | | dMazo*1.2 ; Iron Head ; Cabeza de hierro | rMazo+0.15 ; Broad Head ; Cabeza ancha
?fuB | fu3 | 3 | | quema.golpe+0.2 ; Ember Mallet ; Mazo de ascuas | hiela.golpe+0.12 ; Frozen Mallet ; Mazo helado | debil.golpe+0.2 ; Tainted Mallet ; Mazo emponzoñado
?fuC | fu8 | 2 | | ondaMazo+0.4 ; Wide Tremor ; Temblor ancho | revienta.golpe+0.06 ; Bursting Tremor ; Temblor explosivo
?fuD | fu12 | 3 | | jefe.golpe+0.8 ; Regicide ; Regicidio | esp.golpe+0.6 ; Collector ; Coleccionista | oro.golpe+0.4 ; Sellsword ; Mercenario
?fuE | fu10 | 2 | s2 | dMazo*1.8 rMazo-0.15 ; Oath of Weight ; Voto del peso | rMazo+0.35 dMazo*0.8 ; Oath of Breadth ; Voto de la anchura
?fuF | fu14 | 2 | | vuelo+1.5 ; Clay Shooter ; Tiro al plato | para.golpe+0.25 ; Hammer to Anvil ; Entre mazo y yunque`,
  pulso: `
mano | mazo | 6 | mano+1 | Tireless Hand | Mano incansable | 150^3.4
certero | mano | 10 | crit+0.03 | Precise Strike | Golpe certero | 1500^2.7
cruel | certero | 10 | critX+1 | Cruelty | Crueldad | 60000^3
replica | mano | 5 | replica+1 | Aftershock | Réplica | 400000^8
pu1 | mano | 5 | vMazo+0.08 | Quick Wrist | Muñeca rápida
pu2 | pu1 | 5 | vMazo+0.08 | Oiled Joints | Codos engrasados
pu3 | pu2 | 5 | combo+0.15 | Rhythm | Compás
pu4 | pu3 | 5 | combo+0.2 | Drummer's Heart | Corazón de tambor
pu5 | certero | 5 | crit+0.03 | Rat Anatomy | Anatomía de la rata
pu6 | cruel | 5 | superCrit+0.04 | Perfect Hit | Golpe perfecto
pu7 | pu6 | 200 | dCrit*1.08 | Precision Mastery | Maestría del pulso
pu8 | pu5 | 5 | oroCrit+0.2 | Clean Pelt | Piel intacta
pu9 | replica | 5 | dReplica+0.2 | Louder Echo | Eco más fuerte
pu10 | pu9 | 3 | replica+1 | Cathedral Echo | Eco de catedral
pu11 | pu2 | 5 | doble+0.05 | Double Tap | Golpe doble
pu12 | pu5 | 5 | critMaq+0.03 | Trained Machines | Máquinas adiestradas
pu13 | pu12 | 5 | critMaq+0.03 | Calibrated Springs | Muelles calibrados
pu14 | pu6 | 3 | recarga+0.03 | Second Wind | Segundo aliento
pu15 | pu14 | 3 | dCrit*1.35 | Assassin's Guild | Gremio de asesinos | s2
?puA | pu1 | 3 | | vMazo+0.15 ; Woodpecker ; Pájaro carpintero | dMazo*1.15 ; Slow and Sure ; Lento pero seguro
?puB | pu5 | 3 | | crit+0.05 ; Many Small Cuts ; Muchos cortes | critX+2 ; One Deep Cut ; Un corte hondo
?puC | pu8 | 2 | | oroCrit+0.8 ; Furrier ; Peletero | recarga+0.06 ; Adrenaline ; Adrenalina
?puD | pu10 | 2 | | dReplica+0.5 ; Thunderous Echo ; Eco atronador | hiela.golpe+0.12 ; Cold Echo ; Eco frío | quema.golpe+0.2 ; Burning Echo ; Eco ardiente
?puE | pu13 | 2 | s2 | critMaq+0.12 ; Machine Spirit ; Espíritu de máquina | superCrit+0.12 ; Human Spirit ; Espíritu humano
?puF | pu4 | 3 | | combo+0.5 ; Frenzy ; Frenesí | doble+0.12 ; Ambidextrous ; Ambidiestro`,
  gremio: `
tarifa | mazo | 200 | paga*1.2 | Raise the Rate | Subir la tarifa | 30^2.3
bula | tarifa | 5 | paga*2 | Guild Charter | Bula del Gremio | s1
racha | tarifa | 8 | racha+0.25 | Streak | Racha | 2500^3.8
contable | tarifa | 5 | fuera+0.12 horas+4 | Bookkeeper | Contable | 8000^5
gr1 | tarifa | 5 | pagoMano+0.08 | Skilled Labour | Mano de obra
gr2 | gr1 | 5 | pagoMano+0.1 | Overtime | Horas extra
gr3 | tarifa | 5 | pagoMaq+0.08 | Machine Licence | Licencia de máquinas
gr4 | gr3 | 5 | pagoMaq+0.1 | Night Shift | Turno de noche
gr5 | racha | 5 | tRacha+0.4 | Hold the Tempo | Mantener el ritmo
gr6 | gr5 | 5 | racha+0.3 | Blood Money | Dinero de sangre
gr7 | contable | 4 | horas+6 | Second Ledger | Segundo libro
gr8 | gr7 | 4 | fuera+0.1 | Honest Clerks | Escribanos honrados
gr9 | gr2 | 5 | interes+0.04 | Closing Bonus | Prima de cierre
gr10 | gr9 | 5 | paga*1.12 | Tax Exemption | Exención de impuestos
gr11 | gr4 | 5 | descuento*0.97 | Bulk Purchase | Compra al por mayor
gr12 | gr11 | 5 | descuento*0.97 | Friends in the Forge | Amigos en la forja
gr13 | gr6 | 5 | pJefe+0.6 | Bounty on the King | Precio por el Rey
gr14 | gr13 | 3 | sellos+1 | Sealed Contract | Contrato sellado
gr15 | gr10 | 5 | paga*1.15 | Letters of Credit | Cartas de crédito
gr16 | bula | 2 | paga*3 | Golden Charter | Bula de oro | s5
?grA | gr1 | 3 | | pagoMano+0.25 ; Paid by the Blow ; Pago por golpe | pagoMaq+0.25 ; Paid by the Gear ; Pago por engranaje
?grB | gr5 | 3 | | tRacha+1.2 ; Patience ; Paciencia | racha+0.6 ; Greed ; Codicia
?grC | gr8 | 2 | | fuera+0.2 ; Loyal Watchmen ; Serenos leales | horas+12 ; Long Contract ; Contrato largo
?grD | gr12 | 2 | | descHerr*0.88 ; Weapon Dealer ; Tratante de armas | descMaq*0.88 ; Scrap Dealer ; Chatarrero | descuento*0.95 ; General Store ; Colmado
?grE | gr14 | 2 | s3 | sellos+1 ; Friends in High Places ; Amigos en las alturas | paga*2 ; Friends in Low Places ; Amigos en los bajos fondos
?grF | gr15 | 3 | | interes+0.12 ; Investor ; Inversor | paga*1.2 ; Cash in Hand ; Dinero en mano`,
  gatos: `
gato | mazo | 12 | nGato+1 | Alley Cat | Gato callejero | 60^2.4
garras | gato | 200 | dGato*1.08 | Steel Claws | Garras de acero | 500^2.5
salto | garras | 6 | rGato+0.17 | Sweeping Paw | Zarpazo amplio | 40000^5
jauria | garras | 2 | vGato+0.6 vAuto+0.6 | Quicksilver | Azogue | s2
ga1 | gato | 5 | vGato+0.1 | Empty Stomach | Barriga vacía
ga2 | ga1 | 5 | dGato*1.15 | Sharpening Post | Poste de afilar
ga3 | ga2 | 5 | dGato*1.15 | Cathedral Mouser | Gato de catedral
ga4 | ga3 | 5 | nGato+1 | Double Swipe | Doble zarpazo
ga5 | ga4 | 4 | nGato+2 | Whirlwind of Claws | Torbellino de garras
ga6 | gato | 5 | guardia+0.4 | Gatekeeper | Portero
ga7 | ga6 | 4 | guardia+0.6 | Nine Lives | Siete vidas
ga8 | ga1 | 5 | esp.zarpa+0.3 | Curiosity | Curiosidad
ga9 | ga8 | 5 | oro.zarpa+0.12 | Gifts on the Doorstep | Regalos en la puerta
ga10 | salto | 4 | rGato+0.12 | Pounce | Salto de caza
ga11 | ga10 | 4 | para.zarpa+0.12 | Pinned Down | Contra el suelo
ga12 | ga3 | 5 | vGato+0.12 | Night Eyes | Ojos de noche
ga13 | ga9 | 4 | jefe.zarpa+0.4 | A Cat May Look at a King | Un gato puede mirar a un rey
ga14 | ga12 | 5 | dGato*1.2 | Saber Teeth | Dientes de sable
ga15 | ga5 | 2 | dGato*1.6 | Lord of the Alley | Señor del callejón | s3
?gaA | ga1 | 3 | | vGato+0.2 ; Lean Cat ; Gato flaco | dGato*1.2 ; Fat Cat ; Gato gordo
?gaB | ga2 | 3 | | quema.zarpa+0.15 ; Furnace Cat ; Gato de horno | hiela.zarpa+0.1 ; Snow Cat ; Gato de nieve | debil.zarpa+0.18 ; Sewer Cat ; Gato de cloaca
?gaC | ga7 | 2 | | guardia+1.5 fOrden+0.4 ; Sentinel ; Centinela | vGato+0.25 cdOrden*0.85 ; Roamer ; Vagabundo
?gaD | ga11 | 2 | | rGato+0.3 ; Tiger Leap ; Salto de tigre | revienta.zarpa+0.06 ; Hairball ; Bola de pelo
?gaE | ga13 | 3 | | oro.zarpa+0.35 ; Lucky Cat ; Gato de la suerte | esp.zarpa+0.7 ; Choosy Cat ; Gato exigente
?gaF | ga14 | 2 | s2 | nGato+5 dGato*0.85 ; Frenzy ; Frenesí | dGato*1.6 nGato-3 ; One Perfect Strike ; Un solo zarpazo perfecto`,
  cebo: `
migas | mazo | 10 | campo+0.1 | Trail of Crumbs | Rastro de migas | 60^3
tuneles | migas | 10 | llegada+0.2 | Open Tunnels | Abrir túneles | 250^3.2
perfume | migas | 8 | especial+0.005 | Queen's Perfume | Perfume de reina | 4000^3.8
trofeo | perfume | 12 | pagoEsp+0.4 | Trophies | Trofeos | 30000^3.4
ce1 | migas | 5 | campo+0.05 | Rancid Butter | Manteca rancia
ce2 | tuneles | 5 | llegada+0.15 | Wider Gutters | Alcantarillas anchas
ce3 | ce2 | 5 | llegada+0.2 | Loosened Grates | Rejas flojas
ce4 | ce1 | 5 | camada+0.05 | Big Litters | Camadas grandes
ce5 | ce4 | 5 | camada+0.06 | Fertile Nests | Nidos fértiles
ce6 | ce5 | 5 | camada+0.08 | Royal Nurseries | Criaderos reales
ce7 | perfume | 5 | especial+0.004 | Coloured Cheese | Queso de colores
ce8 | ce7 | 5 | especial+0.005 | Rare Breeds | Razas raras
ce9 | trofeo | 5 | pagoEsp+0.5 | Taxidermy | Taxidermia
ce10 | ce9 | 5 | pagoEsp+0.6 | Museum Pieces | Piezas de museo
ce11 | ce3 | 4 | cuota*0.95 | Thinner Census | Censo aligerado
ce12 | ce11 | 4 | cuota*0.95 | Friendly Census Taker | Censador amigo
ce13 | ce8 | 4 | esp+0.25 | Known Weaknesses | Puntos débiles
ce14 | ce6 | 5 | campo+0.06 | Cheese Lighthouse | Faro de queso
ce15 | ce10 | 2 | especial+0.015 | The Queen's Own Nose | La nariz de la reina | s3
?ceA | perfume | 3 | | peso.lazo*1.8 ; Pink Ribbons ; Lazos rosas | peso.dorada*1.8 ; Gold Dust ; Polvo de oro | peso.albina*1.8 ; White Chalk ; Tiza blanca
?ceB | ce7 | 3 | | peso.bomba*2 ; Fuse Paper ; Papel de mecha | peso.peste*2 ; Swamp Water ; Agua de charca | peso.ladrona*2 ; Open Purses ; Bolsas abiertas
?ceC | ce3 | 2 | | llegada+0.6 ; Flood Gates ; Compuertas | campo+0.15 ; Standing Room ; Todas de pie
?ceD | ce5 | 2 | | camada+0.2 ; Multiply ; Multiplicaos | pagoEsp+0.8 ; Pedigree ; Pedigrí
?ceE | ce12 | 2 | s2 | cuota*0.8 ; Get It Over With ; Acabar cuanto antes | paga*1.6 cuota*1.25 ; Stretch It Out ; Alargar el encargo
?ceF | ce13 | 2 | | peso.sargento*2.5 ; Bugle Call ; Toque de corneta | esp+0.6 ; Marked Targets ; Blancos marcados`,
  veneno: `
frasco | mazo | 1 | veneno+1 | Poison Flask | Frasco de veneno | 900
dosis | frasco | 200 | dVen*1.08 | Lethal Dose | Dosis mortal | 900^2.5
nube | frasco | 8 | rNube+0.12 | Dense Cloud | Nube densa | 4000^3.8
dura | nube | 8 | tNube+0.8 | Lingering Fumes | Persistencia | 12000^3.6
destila | frasco | 8 | cdNube*0.9 | Distillery | Destilería | 8000^3.8
contagio | dosis | 6 | contagio+0.04 | Contagion | Contagio | 800000^8
niebla | contagio | 3 | niebla+0.12 | Perpetual Fog | Niebla perpetua | s3
ve1 | dosis | 5 | dVen*1.15 | Arsenic | Arsénico
ve2 | ve1 | 5 | dVen*1.2 | Hemlock | Cicuta
ve3 | ve2 | 5 | dVen*1.2 | Black Lotus | Loto negro
ve4 | dura | 5 | lento+0.08 | Sticky Vapour | Vapor pegajoso
ve5 | ve4 | 5 | debil.veneno+0.08 | Brittle Bones | Huesos quebradizos
ve6 | destila | 3 | frascos+1 | Bandolier | Bandolera
ve7 | ve6 | 5 | cdNube*0.92 | Glass Blowers | Sopladores de vidrio
ve8 | nube | 5 | rNube+0.08 | Heavier than Air | Más pesado que el aire
ve9 | contagio | 5 | contagio+0.04 | Patient Zero | Paciente cero
ve10 | ve9 | 4 | oro.veneno+0.12 | Pharmacists' Guild | Gremio de boticarios
ve11 | ve2 | 5 | jefe.veneno+0.35 | Royal Taster | Catador real
ve12 | ve3 | 3 | dVen*1.5 | Philosopher's Bane | Ponzoña filosofal | s2
?veA | ve1 | 3 | | dVen*1.2 ; Concentrated ; Concentrado | rNube+0.2 ; Diluted ; Diluido
?veB | ve8 | 3 | | tNube+3 ; Slow Smoke ; Humo lento | cdNube*0.82 ; Quick Smoke ; Humo rápido
?veC | ve5 | 2 | | debil.veneno+0.3 ; Corrosive ; Corrosivo | lento+0.25 ; Narcotic ; Narcótico | revienta.veneno+0.05 ; Volatile ; Volátil
?veD | ve7 | 2 | | frascos+2 ; Cluster Flasks ; Racimo de frascos | dVen*1.3 ; One Big Bottle ; Un solo botellón
?veE | ve10 | 2 | | contagio+0.12 ; Epidemic ; Epidemia | oro.veneno+0.5 ; Quarantine Tax ; Tasa de cuarentena
?veF | niebla | 2 | s3 | niebla+0.2 ; Everywhere at Once ; En todas partes | dVen*1.4 ; Right Here ; Justo aquí`,
  ballesta: `
ballesta | mazo | 1 | ballesta+1 | Nail Crossbow | Ballesta de clavos
ba1 | ballesta | 5 | dBal*1.15 | Long Nails | Clavos largos
ba2 | ba1 | 5 | dBal*1.15 | Coffin Nails | Clavos de ataúd
ba3 | ba2 | 5 | dBal*1.2 | Relic Nails | Clavos de reliquia
ba4 | ba1 | 200 | dBal*1.08 | Crossbow Mastery | Maestría de la ballesta
ba5 | ballesta | 6 | vBal+0.12 | Goat's Foot Lever | Palanca de pata de cabra
ba6 | ba5 | 6 | vBal+0.12 | Repeating Crank | Manivela de repetición
ba7 | ba6 | 5 | vBal+0.15 | Two Loaders | Dos cargadores
ba8 | ballesta | 5 | aBal+0.15 | Broad Tips | Puntas anchas
ba9 | ba8 | 4 | nBal+1 | Extra String | Cuerda extra
ba10 | ba9 | 3 | nBal+1 | Organ Gun | Órgano de clavos
ba11 | ba2 | 5 | critBal+0.05 | Between the Eyes | Entre los ojos
ba12 | ba11 | 5 | jefe.flecha+0.4 | Kingpiercer | Atraviesarreyes
ba13 | ba7 | 4 | para.flecha+0.1 | Nailed Down | Clavadas al suelo
ba14 | ba12 | 5 | esp.flecha+0.3 | Marksman's Eye | Ojo de tirador
ba15 | ba10 | 4 | oro.flecha+0.12 | Recovered Nails | Clavos recuperados
ba16 | ba3 | 3 | dBal*1.5 | Saint Nail | Santo Clavo | s2
?baA | ba5 | 3 | | vBal+0.2 ; Light Bow ; Arco ligero | dBal*1.2 ; Heavy Bow ; Arco pesado
?baB | ba8 | 3 | | aBal+0.4 ; Harpoons ; Arpones | critBal+0.08 ; Needles ; Agujas
?baC | ba2 | 3 | | quema.flecha+0.2 ; Pitch Bolts ; Saetas de brea | hiela.flecha+0.12 ; Ice Bolts ; Saetas de hielo | debil.flecha+0.2 ; Rusty Bolts ; Saetas oxidadas
?baD | ba9 | 2 | | nBal+2 ; Fan of Nails ; Abanico de clavos | dBal*1.35 ; Single Shot ; Tiro único
?baE | ba13 | 2 | s2 | revienta.flecha+0.08 ; Powder Tips ; Puntas de pólvora | vBal+0.5 ; Mad Crank ; Manivela loca
?baF | ba14 | 2 | | jefe.flecha+1 ; Royal Hunt ; Caza real | oro.flecha+0.45 ; Poacher ; Furtivo`,
  cepos: `
ratonera | mazo | 8 | nTrampa+3 | Rat Traps | Ratoneras | 2500^3.6
tr1 | ratonera | 5 | dTrampa*1.15 | Stiffer Springs | Muelles duros
tr2 | tr1 | 5 | dTrampa*1.15 | Serrated Jaws | Mandíbulas de sierra
tr3 | tr2 | 5 | dTrampa*1.2 | Bear Traps | Cepos de oso
tr4 | tr1 | 200 | dTrampa*1.08 | Trap Mastery | Maestría de los cepos
tr5 | ratonera | 5 | vTrampa+0.12 | Quick Reset | Rearme rápido
tr6 | tr5 | 5 | vTrampa+0.15 | Clockwork Reset | Rearme de relojería
tr7 | ratonera | 5 | rTrampa+0.12 | Wider Jaws | Mandíbulas anchas
tr8 | tr7 | 5 | rTrampa+0.12 | Chained Traps | Cepos encadenados
tr9 | tr6 | 4 | nTrampa+3 | Trap Workshop | Taller de cepos
tr10 | tr9 | 4 | nTrampa+4 | Trap Factory | Fábrica de cepos
tr11 | tr8 | 4 | para.cepo+0.15 | No Way Out | Sin salida
tr12 | tr2 | 5 | oro.cepo+0.15 | Untouched Bait | Cebo intacto
tr13 | tr12 | 5 | esp.cepo+0.35 | Labelled Cheese | Queso con etiqueta
tr14 | tr3 | 5 | jefe.cepo+0.5 | Royal Trapdoor | Trampilla real
tr15 | tr13 | 4 | oro.cepo+0.2 | Resold Pelts | Pieles revendidas
tr16 | tr14 | 3 | dTrampa*1.5 | The Iron Maw | Las fauces de hierro | s2
?trA | tr1 | 3 | | dTrampa*1.2 ; Guillotines ; Guillotinas | vTrampa+0.25 ; Hair Triggers ; Gatillos finos
?trB | tr7 | 3 | | rTrampa+0.25 ; Net Traps ; Cepos de red | debil.cepo+0.25 ; Bone Splitters ; Quebrantahuesos
?trC | tr8 | 2 | | revienta.cepo+0.12 ; Mined Traps ; Cepos minados | hiela.cepo+0.25 ; Frost Traps ; Cepos de escarcha | quema.cepo+0.35 ; Brazier Traps ; Cepos de brasero
?trD | tr9 | 2 | | nTrampa+8 dTrampa*0.85 ; Minefield ; Campo de cepos | dTrampa*1.4 nTrampa-4 ; Few but Good ; Pocos y buenos
?trE | tr11 | 2 | s2 | vTrampa+0.6 ; Perpetual Motion ; Movimiento perpetuo | rTrampa+0.4 ; Pit Traps ; Fosos
?trF | tr15 | 3 | | oro.cepo+0.4 ; Fur Trade ; Comercio de pieles | esp.cepo+0.8 ; Gilded Bait ; Cebo dorado`,
  doctrina: `
doctrina | mazo | 200 | dano*1.2 | Purge Doctrine | Doctrina de purga | 6000^2.9
do1 | doctrina | 5 | maq*1.1 | Rite of Oil | Rito del aceite
do2 | do1 | 5 | maq*1.12 | Rite of Rust | Rito del óxido
do3 | doctrina | 5 | herr*1.1 | Rite of Smoke | Rito del humo
do4 | do3 | 5 | herr*1.12 | Rite of Iron | Rito del hierro
do5 | doctrina | 5 | area+0.04 | Wide Mercy | Misericordia amplia
do6 | do5 | 5 | area+0.04 | Wider Mercy | Misericordia mayor
do7 | do4 | 5 | cd*0.96 | Breviary | Breviario
do8 | do7 | 5 | cd*0.95 | Short Prayers | Rezos cortos
do9 | do2 | 5 | porArma+0.02 | Full Arsenal | Arsenal completo
do10 | do9 | 5 | porArma+0.03 | Walking Armoury | Armería andante
do11 | do6 | 5 | jefe+0.25 | Tyrannicide | Tiranicidio
do12 | do8 | 1 | escudero.veneno+1 | Squire of Flasks | Escudero de los frascos
do13 | do12 | 1 | escudero.bomba+1 | Squire of Powder | Escudero de la pólvora
do14 | do13 | 1 | escudero.rayo+1 | Squire of Storms | Escudero de la tormenta
do15 | do14 | 1 | escudero.hielo+1 | Squire of Frost | Escudero de la escarcha
do16 | do15 | 1 | escudero.queso+1 | Squire of Cheese | Escudero del queso
do17 | do13 | 4 | vEscudero+0.25 | Drilled Squires | Escuderos entrenados
do18 | do11 | 3 | dano*1.8 | Holy Broom | La Santa Escoba | s4
?doA | doctrina | 3 | | dMazo*1.2 maq*0.92 ; Oath of the Hand ; Voto de la mano | maq*1.3 dMazo*0.8 ; Oath of the Gear ; Voto del engranaje | herr*1.3 maq*0.92 ; Oath of the Flask ; Voto del frasco
?doB | do6 | 2 | | area+0.15 dano*0.9 ; Oath of Reach ; Voto del alcance | dano*1.25 area-0.06 ; Oath of Focus ; Voto del enfoque
?doC | do8 | 2 | | cd*0.85 herr*0.92 ; Zeal ; Celo | herr*1.35 cd*1.12 ; Solemnity ; Solemnidad
?doD | do10 | 2 | s3 | porArma+0.08 ; Jack of All Trades ; Aprendiz de todo | dano*1.5 ; Master of One ; Maestro de uno
?doE | do11 | 2 | | jefe+1 ; Down with Kings ; Abajo los reyes | esp+0.7 ; Down with Nobles ; Abajo los nobles`,
  cuervos: `
cuervo | mazo | 8 | nCuervo+1 | Gallows Crow | Cuervo de horca
cu1 | cuervo | 5 | dCuervo*1.15 | Iron Beaks | Picos de hierro
cu2 | cu1 | 5 | dCuervo*1.15 | Eye Peckers | Sacaojos
cu3 | cu2 | 5 | dCuervo*1.2 | Ravens of the Spire | Cuervos de la Aguja
cu4 | cu1 | 200 | dCuervo*1.08 | Falconry | Cetrería
cu5 | cuervo | 5 | vCuervo+0.12 | Hungry Flock | Bandada hambrienta
cu6 | cu5 | 5 | vCuervo+0.12 | Tailwind | Viento de cola
cu7 | cu6 | 4 | nCuervo+2 | Rookery | Grajera
cu8 | cu7 | 4 | nCuervo+2 | Black Sky | Cielo negro
cu9 | cuervo | 5 | rCuervo+0.15 | Spread Wings | Alas abiertas
cu10 | cu9 | 5 | rCuervo+0.15 | Wing Buffet | Aletazo
cu11 | cu2 | 5 | oro.pico+0.2 | Shiny Things | Cosas brillantes
cu12 | cu11 | 5 | oro.pico+0.25 | Nest of Coins | Nido de monedas
cu13 | cu11 | 5 | esp.pico+0.4 | Picky Eaters | Paladar fino
cu14 | cu3 | 5 | jefe.pico+0.5 | Ill Omen | Mal agüero
cu15 | cu10 | 4 | para.pico+0.15 | Startled | Sobresalto
cu16 | cu8 | 2 | dCuervo*1.6 | Parliament of Crows | Parlamento de cuervos | s3
?cuA | cu5 | 3 | | vCuervo+0.25 ; Swifts ; Vencejos | dCuervo*1.2 ; Vultures ; Buitres
?cuB | cu2 | 3 | | debil.pico+0.25 ; Plague Beaks ; Picos apestados | quema.pico+0.25 ; Ember Feathers ; Plumas de ascuas | hiela.pico+0.15 ; Winter Feathers ; Plumas de invierno
?cuC | cu10 | 2 | | revienta.pico+0.12 ; Powder Eggs ; Huevos de pólvora | rCuervo+0.35 ; Great Wings ; Grandes alas
?cuD | cu12 | 2 | | oro.pico+0.8 ; Thieving Magpies ; Urracas ladronas | esp.pico+1 ; Trained Eye ; Ojo entrenado
?cuE | cu14 | 2 | | jefe.pico+1.2 ; Crown Snatchers ; Robacoronas | vCuervo+0.35 ; Restless ; Sin descanso
?cuF | cu7 | 2 | s2 | nCuervo+5 dCuervo*0.85 ; Murder ; Nubarrón | dCuervo*1.5 nCuervo-2 ; The Two Ravens ; Los dos cuervos`,
  barril: `
barril | mazo | 1 | barril+1 | Powder Keg | Barril de pólvora
po1 | barril | 5 | dBar*1.15 | Coarse Grain | Grano grueso
po2 | po1 | 5 | dBar*1.15 | Fine Grain | Grano fino
po3 | po2 | 5 | dBar*1.2 | Consecrated Powder | Pólvora consagrada
po4 | po1 | 200 | dBar*1.08 | Gunpowder Mastery | Maestría de la pólvora
po5 | barril | 5 | rBar+0.08 | Bigger Kegs | Barriles mayores
po6 | po5 | 5 | rBar+0.08 | Iron Hoops | Aros de hierro
po7 | barril | 5 | cdBar*0.92 | Cooperage | Tonelería
po8 | po7 | 5 | cdBar*0.92 | Powder Monkeys | Grumetes de pólvora
po9 | po6 | 4 | metralla+2 | Shrapnel | Metralla
po10 | po9 | 4 | metralla+2 | Bucket of Nails | Cubo de clavos
po11 | po2 | 5 | jefe.bomba+0.4 | Gunpowder Plot | Conjura de la pólvora
po12 | po8 | 4 | oro.bomba+0.12 | Demolition Permit | Permiso de derribo
po13 | po12 | 5 | esp.bomba+0.35 | Loud Greeting | Saludo ruidoso
po14 | po10 | 4 | para.bomba+0.15 | Deafened | Ensordecidas
po15 | po11 | 5 | dBomba*1.15 | Dynamite Breeder | Criador de dinamiteras
po16 | po3 | 3 | dBar*1.5 | Grand Finale | Gran traca | s2
?poA | po1 | 3 | | dBar*1.2 ; Packed Tight ; Bien prensado | rBar+0.15 ; Packed Loose ; Mal prensado
?poB | po6 | 3 | | quema.bomba+0.3 ; Tar Kegs ; Barriles de brea | hiela.bomba+0.2 ; Brine Kegs ; Barriles de salmuera | debil.bomba+0.25 ; Acid Kegs ; Barriles de ácido
?poC | po8 | 2 | | cdBar*0.8 ; Short Fuse ; Mecha corta | dBar*1.35 ; Long Fuse ; Mecha larga
?poD | po10 | 2 | | metralla+6 ; Scrap Kegs ; Barriles de chatarra | rBar+0.25 ; Giant Keg ; Barril gigante
?poE | po13 | 2 | | oro.bomba+0.45 ; Salvage Rights ; Derecho de rescate | jefe.bomba+1 ; Undermining ; Zapa
?poF | po15 | 2 | s2 | barriles+1 ; Twin Kegs ; Barriles gemelos | dBomba*1.5 ; Chain Reaction ; Reacción en cadena`,
  incienso: `
incensario | mazo | 8 | nIncen+1 | Toxic Censers | Incensarios tóxicos | ^6
in1 | incensario | 5 | dIncen*1.15 | Bitter Resin | Resina amarga
in2 | in1 | 5 | dIncen*1.15 | Myrrh and Mercury | Mirra y mercurio
in3 | in2 | 5 | dIncen*1.2 | Saints' Ashes | Ceniza de santos
in4 | in1 | 200 | dIncen*1.08 | Thurifer's Art | Arte del turiferario
in5 | incensario | 5 | vIncen+0.12 | Swinging Chains | Cadenas al vuelo
in6 | in5 | 5 | vIncen+0.15 | Longer Procession | Procesión larga
in7 | incensario | 5 | rIncen+0.1 | Open Lids | Tapas abiertas
in8 | in7 | 5 | rIncen+0.12 | Great Censers | Botafumeiros
in9 | in7 | 5 | tIncen+0.6 | Slow Coals | Brasas lentas
in10 | in9 | 4 | tIncen+0.8 | Sealed Windows | Ventanas selladas
in11 | in6 | 3 | nIncen+2 | Choir of Smoke | Coro de humo
in12 | in11 | 3 | nIncen+2 | High Mass | Misa mayor
in13 | in2 | 5 | jefe.veneno+0.25 | Excommunication | Excomunión
in14 | in8 | 4 | lento+0.06 | Drowsy Smoke | Humo soporífero
in15 | in3 | 3 | dIncen*1.5 | Breath of the Broom | Aliento de la Escoba | s2
in16 | in13 | 5 | pagoMaq+0.12 | Collection Plate | Cepillo de limosnas
?inA | in1 | 3 | | dIncen*1.2 ; Black Incense ; Incienso negro | rIncen+0.2 ; White Incense ; Incienso blanco
?inB | in5 | 3 | | vIncen+0.25 ; Hurried Mass ; Misa apresurada | tIncen+1.5 ; Solemn Mass ; Misa solemne
?inC | in8 | 2 | | incenso.quema+0.5 ; Burning Coals ; Carbones vivos | incenso.hiela+0.12 ; Cold Smoke ; Humo frío | incenso.oro+0.4 ; Golden Smoke ; Humo dorado
?inD | in10 | 2 | | tIncen+3 ; Eternal Vigil ; Vigilia eterna | dIncen*1.3 ; Sudden Death ; Muerte súbita
?inE | in12 | 2 | s2 | nIncen+4 ; Full Choir ; Coro completo | dIncen*1.5 ; Soloist ; Solista
?inF | in14 | 2 | | lento+0.2 ; Lullaby ; Nana | debil.veneno+0.2 ; Penance ; Penitencia`,
  tormenta: `
vara | mazo | 1 | rayo+1 | Storm Rod | Vara de tormenta
to1 | vara | 5 | dRayo*1.15 | Copper Tip | Punta de cobre
to2 | to1 | 5 | dRayo*1.15 | Silver Tip | Punta de plata
to3 | to2 | 5 | dRayo*1.2 | Bottled Thunder | Trueno embotellado
to4 | to1 | 200 | dRayo*1.08 | Storm Mastery | Maestría de la tormenta
to5 | vara | 6 | nRayo+3 | Forked Path | Camino ramificado
to6 | to5 | 6 | nRayo+4 | Wet Fur | Pelo mojado
to7 | to6 | 5 | nRayo+6 | Flooded Floor | Suelo inundado
to8 | vara | 5 | cdRayo*0.92 | Restless Sky | Cielo inquieto
to9 | to8 | 5 | cdRayo*0.92 | Kite Strings | Hilos de cometa
to10 | to5 | 5 | rRayo+0.12 | Long Arc | Arco largo
to11 | to9 | 3 | rayos+1 | Second Bolt | Segundo rayo
to12 | to10 | 4 | para.rayo+0.15 | Numb Paws | Patas dormidas
to13 | to2 | 5 | jefe.rayo+0.5 | Crown of Copper | Corona de cobre
to14 | to11 | 4 | cielo+1 | Clouds Overhead | Nubarrones
to15 | to7 | 4 | oro.rayo+0.12 | Melted Coins | Monedas fundidas
to16 | to3 | 3 | dRayo*1.5 | Wrath of the Spire | Ira de la Aguja | s2
?toA | to1 | 3 | | dRayo*1.2 ; High Voltage ; Alta tensión | nRayo+8 ; High Current ; Alta corriente
?toB | to8 | 3 | | cdRayo*0.82 ; Static ; Electricidad estática | rRayo+0.25 ; Conductors ; Conductores
?toC | to12 | 2 | | quema.rayo+0.35 ; Wildfire ; Fuego salvaje | para.rayo+0.4 ; Paralysis ; Parálisis | debil.rayo+0.3 ; Burnt Nerves ; Nervios quemados
?toD | to14 | 2 | | cielo+4 ; Endless Storm ; Tormenta sin fin | dRayo*1.35 ; Eye of the Storm ; Ojo de la tormenta
?toE | to15 | 2 | | revienta.rayo+0.06 ; Ball Lightning ; Rayo en bola | oro.rayo+0.45 ; Storm Insurance ; Seguro de tormentas
?toF | to13 | 2 | s2 | rayos+2 ; Trident ; Tridente | dRayo*1.6 ; Spear of Heaven ; Lanza del cielo`,
  fuego: `
fuego | mazo | 1 | fuego+1 | Flamethrower | Lanzallamas
brea | fuego | 200 | dFuego*1.08 | Blessed Pitch | Brea bendita | ^2.4
tanque | fuego | 6 | gas+1 rFuego+0.1 | Double Tank | Depósito doble | ^4
fi1 | brea | 5 | dFuego*1.15 | Whale Oil | Aceite de ballena
fi2 | fi1 | 5 | dFuego*1.15 | White Phosphor | Fósforo blanco
fi3 | fi2 | 5 | dFuego*1.2 | Dragon's Bile | Bilis de dragón
fi4 | tanque | 5 | recGas+0.2 | Pressure Pump | Bomba de presión
fi5 | fi4 | 5 | gas+1.5 | Third Tank | Tercer depósito
fi6 | fuego | 5 | dQuema*1.15 | Greasy Fur | Pelo grasiento
fi7 | fi6 | 5 | dQuema*1.15 | Living Torches | Antorchas vivas
fi8 | fi6 | 5 | propaga+0.15 | Dry Straw | Paja seca
fi9 | fi8 | 5 | propaga+0.2 | Bellows | Fuelles
fi10 | fi4 | 5 | tBrasa+0.8 | Burning Ground | Suelo ardiente
fi11 | fi10 | 4 | rFuego+0.12 | Wide Nozzle | Boquilla ancha
fi12 | fi2 | 5 | jefe.fuego+0.35 | Roast King | Rey asado
fi13 | fi9 | 4 | revienta.fuego+0.03 | Popping | Reventones
fi14 | fi7 | 4 | oro.fuego+0.12 | Charcoal Trade | Comercio de carbón
fi15 | fi3 | 3 | dFuego*1.5 | Holy Fire | Fuego santo | s2
?fiA | fi1 | 3 | | dFuego*1.2 ; Blue Flame ; Llama azul | rFuego+0.15 ; Red Flame ; Llama roja
?fiB | fi7 | 3 | | dQuema*1.3 ; Slow Roast ; A fuego lento | propaga+0.4 ; Spreading Panic ; Cunde el pánico
?fiC | fi5 | 2 | | gas+5 ; Reservoir ; Embalse | recGas+0.7 ; Gas Main ; Toma de gas
?fiD | fi11 | 2 | | tBrasa+3 ; Scorched Earth ; Tierra quemada | rFuego+0.25 ; Dragon's Mouth ; Boca de dragón
?fiE | fi13 | 2 | s2 | revienta.fuego+0.08 ; Powder Bellies ; Panzas de pólvora | dFuego*1.5 ; White Heat ; Al rojo blanco
?fiF | fi14 | 2 | | oro.fuego+0.45 ; Barbecue Stand ; Puesto de asados | debil.fuego+0.06 ; Blistered ; Ampollas`,
  automatas: `
automata | mazo | 6 | nAuto+1 | Reaper Automaton | Autómata segador | ^8
au1 | automata | 5 | dAuto*1.15 | Honed Scythes | Guadañas afiladas
au2 | au1 | 5 | dAuto*1.15 | Double Blades | Doble hoja
au3 | au2 | 5 | dAuto*1.2 | Spire Steel | Acero de la Aguja
au4 | au1 | 200 | dAuto*1.08 | Automaton Mastery | Maestría de autómatas
au5 | automata | 5 | vAuto+0.12 | Greased Wheels | Ruedas engrasadas
au6 | au5 | 5 | vAuto+0.12 | Extra Boiler | Caldera extra
au7 | automata | 5 | rAuto+0.1 | Long Scythes | Guadañas largas
au8 | au7 | 5 | rAuto+0.1 | Outriggers | Brazos laterales
au9 | au6 | 3 | nAuto+1 | Assembly Line | Cadena de montaje
au10 | au9 | 3 | nAuto+1 | Automaton Foundry | Fundición de autómatas
au11 | au8 | 5 | giro+1 | Whirling Blades | Cuchillas giratorias
au12 | au2 | 5 | jefe.siega+0.4 | Republican Engine | Máquina republicana
au13 | au6 | 4 | oro.siega+0.15 | Coin Hopper | Tolva de monedas
au14 | au13 | 4 | esp.siega+0.35 | Glass Eyes | Ojos de cristal
au15 | au11 | 4 | debil.siega+0.06 | Rusted Edge | Filo oxidado
au16 | au3 | 3 | dAuto*1.5 | Soul of Brass | Alma de latón | s2
?auA | au1 | 3 | | dAuto*1.2 ; Heavy Frame ; Bastidor pesado | vAuto+0.2 ; Light Frame ; Bastidor ligero
?auB | au5 | 3 | | estela.quema+1 ; Leaking Oil ; Aceite derramado | estela.veneno+1 ; Leaking Coolant ; Purga tóxica
?auC | au8 | 2 | | rAuto+0.25 ; Windmill ; Molino | dAuto*1.3 ; Lawnmower ; Cortacésped
?auD | au10 | 2 | s2 | nAuto+3 ; Regiment ; Regimiento | dAuto*1.5 ; Colossus ; Coloso
?auE | au15 | 2 | | giro+4 ; Spinning Top ; Peonza | hiela.siega+0.05 ; Frosted Blades ; Cuchillas heladas
?auF | au14 | 2 | | oro.siega+0.5 ; Toll Collector ; Recaudador | esp.siega+1 ; Headhunter ; Cazarrecompensas`,
  escarcha: `
hielo | mazo | 1 | hielo+1 | Frost Flask | Frasco de escarcha
es1 | hielo | 5 | tHielo+0.5 | Deep Winter | Pleno invierno
es2 | es1 | 5 | tHielo+0.6 | Midnight Cold | Frío de medianoche
es3 | hielo | 5 | rHielo+0.1 | Cold Front | Frente frío
es4 | es3 | 5 | rHielo+0.12 | Blizzard | Ventisca
es5 | hielo | 5 | fragil+0.12 | Glass Bones | Huesos de cristal
es6 | es5 | 5 | fragil+0.18 | Hairline Cracks | Grietas finas
es7 | es3 | 5 | cdHielo*0.92 | Ice House | Nevera
es8 | es7 | 5 | cdHielo*0.92 | Snow Cellar | Pozo de nieve
es9 | es5 | 5 | quiebra+0.06 | Shatter | Quebranto
es10 | es9 | 5 | dHielo*1.15 | Ice Splinters | Esquirlas
es11 | es10 | 200 | dHielo*1.08 | Frost Mastery | Maestría de la escarcha
es12 | es2 | 5 | helor+0.05 | Draughty Halls | Corrientes de aire
es13 | es6 | 5 | jefe+0.2 | Cold Feet | Pies fríos
es14 | es9 | 5 | oro.hielo+0.2 | Frozen Goods | Congelados
es15 | es11 | 5 | dHielo*1.2 | Black Ice | Hielo negro
es16 | es12 | 3 | fragil+0.4 | Absolute Zero | Cero absoluto | s2
?esA | es1 | 3 | | tHielo+1.2 ; Long Freeze ; Helada larga | cdHielo*0.82 ; Short Freeze ; Helada corta
?esB | es6 | 3 | | fragil+0.4 ; Brittle ; Quebradizas | quiebra+0.1 ; Unstable ; Inestables
?esC | es4 | 2 | | rHielo+0.3 ; Avalanche ; Alud | dHielo*1.5 ; Hailstones ; Pedrisco
?esD | es8 | 2 | | helor+0.15 ; Permafrost ; Permafrost | tHielo+2 ; Tomb of Ice ; Tumba de hielo
?esE | es14 | 2 | | oro.hielo+0.6 ; Ice Trade ; Comercio del hielo | dHielo*1.4 ; Needles of Ice ; Agujas de hielo
?esF | es13 | 2 | s2 | quiebra+0.2 ; Domino ; Dominó | jefe+0.8 ; Frozen Throne ; Trono helado`,
  campanas: `
campana | mazo | 1 | campana+1 | Bell of Judgement | Campana del Juicio
badajo | campana | 5 | golpe+0.05 | Greater Clapper | Badajo mayor | ^6
omega | badajo | 1 | omega+1 | Omega Gas | Gas Omega | s4
ca1 | campana | 5 | dCamp*1.2 | Cast Bronze | Bronce fundido
ca2 | ca1 | 5 | dCamp*1.25 | Drowned Bell | Campana ahogada
ca3 | ca1 | 200 | dCamp*1.08 | Bell Mastery | Maestría de la campana
ca4 | campana | 5 | cdCampana*0.93 | Second Bell-ringer | Segundo campanero
ca5 | ca4 | 5 | cdCampana*0.93 | Longer Ropes | Sogas largas
ca6 | ca5 | 5 | cdCampana*0.93 | Bell-ringers' Guild | Gremio de campaneros
ca7 | badajo | 5 | golpe+0.03 | Cracked Bell | Campana rajada
ca8 | ca4 | 5 | euforia+2 | Feast Day | Día de fiesta
ca9 | ca8 | 5 | euforia+2 | Octave | Octava
ca10 | ca1 | 4 | aturde+0.5 | Tinnitus | Pitido en los oídos
ca11 | ca2 | 5 | jefe.campana+0.3 | For Whom It Tolls | Por quién doblan
ca12 | ca6 | 2 | ecos+1 | Echoing Toll | Tañido con eco
ca13 | ca9 | 5 | oro.campana+0.15 | Paid Mass | Misa pagada
ca14 | ca10 | 4 | recCamp+1.5 | Call to Arms | Llamada a las armas
?caA | ca1 | 3 | | dCamp*1.4 ; Bourdon ; Bordón | cdCampana*0.85 ; Hand Bells ; Campanillas
?caB | ca8 | 3 | | euforia+4 ; Carnival ; Carnaval | oro.campana+0.4 ; Funeral Fees ; Pompas fúnebres
?caC | ca10 | 2 | | aturde+1.5 ; Stunning Toll ; Tañido aturdidor | hiela.campana+0.3 ; Winter Toll ; Tañido invernal | quema.campana+0.4 ; Fire Alarm ; Toque de incendio
?caD | ca7 | 2 | | golpe+0.07 ; Doomsday ; Día del Juicio | dCamp*1.8 ; Iron Tongue ; Lengua de hierro
?caE | ca12 | 1 | s4 | ecos+2 ; Peal ; Repique | cdCampana*0.65 ; Metronome ; Metrónomo
?caF | ca14 | 2 | | recCamp+5 ; Muster ; Toque de reunión | debil.campana+0.35 ; Dread ; Pavor`,
  festin: `
queso | mazo | 1 | queso+1 | Cursed Cheese | Queso maldito
qu1 | queso | 5 | rQueso+0.12 | Riper | Más curado
qu2 | qu1 | 5 | rQueso+0.12 | Smelly Rind | Corteza apestosa
qu3 | queso | 5 | tQueso+0.6 | Bigger Wheel | Rueda mayor
qu4 | qu3 | 5 | tQueso+0.8 | Hard Cheese | Queso duro
qu5 | queso | 5 | cdQueso*0.92 | Dairy | Quesería
qu6 | qu5 | 5 | cdQueso*0.92 | Goat Herd | Rebaño de cabras
qu7 | qu1 | 5 | dQueso+0.3 | Blue Veins | Vetas azules
qu8 | qu7 | 5 | dQueso+0.5 | Rat Poison Rind | Corteza de matarratas
qu9 | qu3 | 5 | oroQueso+0.1 | Last Supper | Última cena
qu10 | qu9 | 5 | oroQueso+0.15 | Fattened Rats | Ratas cebadas
qu11 | qu4 | 5 | finQueso+500 | Stuffed with Powder | Relleno de pólvora
qu12 | qu11 | 5 | finQueso+800 | Fondue | Fondue
qu13 | qu6 | 2 | quesos+1 | Cheese Board | Tabla de quesos
qu14 | qu8 | 200 | dFestin*1.08 | Cheesemaker's Art | Arte del quesero
qu15 | qu2 | 4 | gula+0.1 | Gluttony | Gula
qu16 | qu12 | 3 | dFestin*1.5 | The Wheel of Doom | La rueda fatal | s2
?quA | qu1 | 3 | | rQueso+0.25 ; Fresh Air ; Aire fresco | tQueso+1.5 ; Aged in Caves ; Curado en cueva
?quB | qu7 | 3 | | dQueso+0.8 ; Toxic Mould ; Moho tóxico | gula+0.15 ; Heavy Meal ; Comida pesada
?quC | qu10 | 2 | | oroQueso+0.4 ; Rich Banquet ; Banquete rico | cdQueso*0.82 ; Fast Food ; Comida rápida
?quD | qu12 | 2 | | finQueso+3000 ; Explosive Dessert ; Postre explosivo | finHielo+1.5 ; Ice Cream ; Helado | finQuema+3 ; Raclette ; Raclette
?quE | qu13 | 2 | s2 | quesos+2 ; Buffet ; Bufé libre | dFestin*1.8 ; Chef's Special ; Especialidad de la casa
?quF | qu15 | 2 | | gula+0.25 ; Food Coma ; Modorra | rQueso+0.35 ; Irresistible ; Irresistible`,
  torres: `
torre | mazo | 6 | nTorre+1 | Nail Turret | Torreta de clavos | ^6
tu1 | torre | 5 | dTorre*1.15 | Tempered Bolts | Pernos templados
tu2 | tu1 | 5 | dTorre*1.15 | Barbed Bolts | Pernos con púas
tu3 | tu2 | 5 | dTorre*1.2 | Relic Bolts | Pernos de reliquia
tu4 | tu1 | 200 | dTorre*1.08 | Turret Mastery | Maestría de las torretas
tu5 | torre | 5 | vTorre+0.12 | Faster Loaders | Cargadores rápidos
tu6 | tu5 | 5 | vTorre+0.15 | Steam Loaders | Cargadores de vapor
tu7 | torre | 5 | aTorre+0.12 | Raised Platforms | Plataformas elevadas
tu8 | tu7 | 5 | aTorre+0.12 | Spyglasses | Catalejos
tu9 | tu1 | 5 | perfora+2 | Piercing Bolts | Pernos perforantes
tu10 | tu6 | 3 | nTorre+1 | Battlements | Almenas
tu11 | tu10 | 3 | nTorre+2 | Fortress | Fortaleza
tu12 | tu2 | 5 | jefe.perno+0.4 | Royal Welcome | Bienvenida real
tu13 | tu8 | 4 | esp.perno+0.35 | Lookouts | Vigías
tu14 | tu13 | 4 | oro.perno+0.15 | Toll Towers | Torres de peaje
tu15 | tu3 | 3 | dTorre*1.5 | Guardian Saints | Santos guardianes | s2
?tuA | tu5 | 3 | | vTorre+0.25 ; Repeaters ; Repetidoras | dTorre*1.2 ; Ballistae ; Balistas
?tuB | tu2 | 3 | | quema.perno+0.2 ; Fire Bolts ; Pernos de fuego | hiela.perno+0.12 ; Frost Bolts ; Pernos de escarcha | debil.perno+0.2 ; Venom Bolts ; Pernos de ponzoña
?tuC | tu9 | 2 | | perfora+8 ; Skewers ; Espetones | revienta.perno+0.08 ; Bursting Bolts ; Pernos explosivos
?tuD | tu11 | 2 | s2 | nTorre+4 ; Crossfire ; Fuego cruzado | dTorre*1.5 ; Lone Bastion ; Bastión solitario
?tuE | tu14 | 2 | | oro.perno+0.5 ; Customs House ; Aduana | aTorre+0.35 ; Lighthouse ; Faro
?tuF | tu12 | 2 | | jefe.perno+1.2 ; Tyrant Traps ; Atrapatiranos | para.perno+0.2 ; Suppressing Fire ; Fuego de supresión`,
};

// ---- what each stat says. type: x multiplies, p percentage, n units, s seconds ----
export const ARMA = { // cause of death: [English, Spanish, icon]
  golpe: ['Mallet', 'Mazo', 'mazo'], zarpa: ['Your cat', 'Tu gato', 'gato'], cepo: ['Traps', 'Cepos', 'trampa'], siega: ['Automatons', 'Autómatas', 'engranaje'], pico: ['Crows', 'Cuervos', 'cuervo'], perno: ['Turrets', 'Torretas', 'torre'],
  veneno: ['Poison', 'Veneno', 'frasco'], fuego: ['Fire', 'Fuego', 'fuego'], flecha: ['Crossbow', 'Ballesta', 'ballesta'], rayo: ['Lightning', 'Rayo', 'centella'], bomba: ['Explosions', 'Explosiones', 'barril'], hielo: ['Shattering ice', 'Hielo roto', 'copo'], campana: ['Bell', 'Campana', 'campana'],
};
export const EFECTO = { // on-hit effects, combined with every weapon: [English, Spanish, type, icon]
  oro: ['kills pay', 'cada muerte paga', 'p', 'moneda'], jefe: ['damage to bosses', 'daño a los jefes', 'p', 'corona'], esp: ['damage to special rats', 'daño a las especiales', 'p', 'diana'],
  quema: ['chance to set rats on fire', 'de prender fuego', 'c', 'fuego'], hiela: ['chance to freeze', 'de congelar', 'c', 'copo'], debil: ['chance to weaken (+40% damage taken)', 'de debilitar (reciben +40 % de daño)', 'c', 'corazon'], revienta: ['chance that the dead explode', 'de que la muerta explote', 'c', 'explosion'], para: ['chance to stun', 'de aturdir', 'c', 'estrella'],
};
export const DATO = { // [English, Spanish, type, icon]
  dano: ['Damage of all your weapons', 'Daño de todas tus armas', 'x', 'yunque'], maq: ['Damage of all your machines and beasts', 'Daño de todas tus máquinas y bestias', 'x', 'engranaje'], herr: ['Damage of all your tools except the mallet', 'Daño de todas tus herramientas menos el mazo', 'x', 'frasco'],
  area: ['Reach of all your weapons', 'Alcance de todas tus armas', 'p', 'onda'], cd: ['Recharge time of all your tools', 'Recarga de todas tus herramientas', 'x', 'reloj'], porArma: ['Damage per weapon you own', 'Daño por cada arma que tengas', 'p', 'eco'], jefe: ['Damage to bosses', 'Daño a los jefes', 'p', 'corona'], esp: ['Damage to special rats', 'Daño a las especiales', 'p', 'diana'], vEscudero: ['Squire speed', 'Velocidad de los escuderos', 'p', 'escudero'],
  dMazo: ['Mallet damage', 'Daño del mazo', 'x', 'mazo'], rMazo: ['Mallet reach', 'Alcance del mazo', 'p', 'onda'], ondaMazo: ['Shockwave around each blow, share of its damage', 'Onda alrededor de cada golpe, parte de su daño', 'p', 'onda'], remate: ['The mallet finishes off rats below this health', 'El mazo remata a las que queden por debajo de esta vida', 'c', 'calavera'], vuelo: ['Pay for mid-air kills', 'Paga por cazarlas al vuelo', 'p', 'pluma'],
  vMazo: ['Hits per second while holding', 'Golpes por segundo al mantener', 'p', 'mano'], crit: ['Critical hit chance', 'Golpe crítico', 'p', 'ojo'], critX: ['Critical damage multiplier', 'Multiplicador de los críticos', 'n', 'calavera'], dCrit: ['Critical damage', 'Daño de los críticos', 'x', 'calavera'], superCrit: ['Chance that a critical hit is perfect (x5)', 'Probabilidad de que un crítico sea perfecto (x5)', 'c', 'estrella'], replica: ['Echoes of each blow', 'Ecos de cada golpe', 'n', 'eco'], dReplica: ['Echo damage', 'Daño de los ecos', 'p', 'eco'], oroCrit: ['Critical kills pay', 'Las muertes críticas pagan', 'p', 'moneda'], doble: ['Chance to strike twice', 'Probabilidad de golpear dos veces', 'c', 'mano'], combo: ['Most damage gained by striking non-stop', 'Daño máximo que ganas golpeando sin parar', 'p', 'tambor'], critMaq: ['Critical chance of your machines and beasts (x3)', 'Crítico de tus máquinas y bestias (x3)', 'p', 'engranaje'], recarga: ['Tool recharge gained with each critical hit', 'Recarga de herramientas con cada crítico', 's', 'reloj'],
  nGato: ['Strikes per leap', 'Zarpazos por salto', 'n', 'gato'], dGato: ['Damage of your cat', 'Daño de tu gato', 'x', 'garra'], rGato: ['Reach of your cat', 'Alcance de tu gato', 'p', 'onda'], vGato: ['Speed of your cat', 'Velocidad de tu gato', 'p', 'bota'], guardia: ['Damage of your cat while it plugs a burrow', 'Daño de tu gato mientras tapa una madriguera', 'p', 'tunel'], cdOrden: ['Rest between whistles', 'Descanso entre silbidos', 'x', 'reloj'], fOrden: ['Damage of the leap when you whistle', 'Daño del salto cuando silbas', 'p', 'garra'],
  directo: ['Damage multiplier of the rat you hit head-on', 'Multiplicador de daño de la rata a la que aciertas de lleno', 'n', 'diana'], rayoMazo: ['Chance that a blow lets loose a lightning bolt', 'Probabilidad de que un golpe suelte un rayo', 'c', 'centella'], agujero: ['Chance that a critical hit opens a black hole', 'Probabilidad de que un crítico abra un agujero negro', 'c', 'estrella'], suerte: ['Luck with crates', 'Suerte con las cajas', 'p', 'estrella'],
  tCadena: ['The combo holds for longer', 'El combo aguanta más', 's', 'reloj'], oroGrado: ['Extra pay per combo grade', 'Paga extra por cada grado del combo', 'p', 'moneda'], tFuria: ['Holy Fury lasts longer', 'La Furia santa dura más', 's', 'reloj'], dFuria: ['Damage during Holy Fury', 'Daño durante la Furia santa', 'p', 'calavera'], oroFuria: ['Pay multiplier during Holy Fury', 'Multiplicador de paga durante la Furia santa', 'n', 'moneda'], vFuria: ['Holy Fury charges faster', 'La Furia santa se carga más rápido', 'p', 'calavera'],
  nTrampa: ['Traps', 'Cepos', 'n', 'trampa'], dTrampa: ['Trap damage', 'Daño de los cepos', 'x', 'trampa'], rTrampa: ['Trap reach', 'Alcance de los cepos', 'p', 'onda'], vTrampa: ['Trap reset speed', 'Velocidad de rearme de los cepos', 'p', 'reloj'],
  nAuto: ['Automatons', 'Autómatas', 'n', 'engranaje'], dAuto: ['Automaton damage', 'Daño de los autómatas', 'x', 'guadana'], rAuto: ['Automaton reach', 'Alcance de los autómatas', 'p', 'onda'], vAuto: ['Automaton speed', 'Velocidad de los autómatas', 'p', 'bota'],
  nCuervo: ['Crows', 'Cuervos', 'n', 'cuervo'], dCuervo: ['Crow damage', 'Daño de los cuervos', 'x', 'cuervo'], rCuervo: ['Crow reach', 'Alcance de los cuervos', 'p', 'onda'], vCuervo: ['Crow speed', 'Velocidad de los cuervos', 'p', 'pluma'],
  nTorre: ['Turrets', 'Torretas', 'n', 'torre'], dTorre: ['Turret damage', 'Daño de las torretas', 'x', 'torre'], vTorre: ['Turret fire rate', 'Cadencia de las torretas', 'p', 'reloj'], aTorre: ['Turret range', 'Alcance de las torretas', 'p', 'diana'], perfora: ['Rats pierced by each bolt', 'Ratas que atraviesa cada perno', 'n', 'ballesta'],
  dVen: ['Poison damage', 'Daño del veneno', 'x', 'gota'], rNube: ['Cloud size', 'Tamaño de la nube', 'p', 'nube'], tNube: ['Cloud duration', 'Duración de la nube', 's', 'reloj'], cdNube: ['Poison flask recharge', 'Recarga del frasco de veneno', 'x', 'alambique'], frascos: ['Flasks per throw', 'Frascos por lanzamiento', 'n', 'frasco'], contagio: ['Chance that a poisoned rat releases another cloud', 'Probabilidad de que una envenenada suelte otra nube', 'c', 'contagio'], niebla: ['Poison in the air of the whole area, always', 'Veneno en el aire de toda la plaza, siempre', 'c', 'nube'], lento: ['Poisoned rats are slower', 'Las envenenadas son más lentas', 'c', 'bota'],
  nIncen: ['Censers', 'Incensarios', 'n', 'incensario'], dIncen: ['Censer damage', 'Daño de los incensarios', 'x', 'incensario'], vIncen: ['Censer speed', 'Velocidad de los incensarios', 'p', 'reloj'], rIncen: ['Censer cloud size', 'Tamaño de su nube', 'p', 'nube'], tIncen: ['Censer cloud duration', 'Duración de su nube', 's', 'reloj'], 'incenso.quema': ['Chance that censer smoke sets rats on fire', 'Probabilidad de que su humo prenda fuego', 'c', 'fuego'], 'incenso.hiela': ['Chance that censer smoke freezes', 'Probabilidad de que su humo congele', 'c', 'copo'], 'incenso.oro': ['Pay for rats killed inside censer smoke', 'Paga por las que mueran en su humo', 'p', 'moneda'],
  dFuego: ['Fire damage', 'Daño del fuego', 'x', 'fuego'], rFuego: ['Jet width', 'Anchura del chorro', 'p', 'onda'], gas: ['Continuous fire', 'Fuego seguido', 's', 'tanque'], recGas: ['Tank refill speed', 'Velocidad de recarga del depósito', 'p', 'tanque'], dQuema: ['Damage of burning fur', 'Daño del pelo en llamas', 'x', 'fuego'], propaga: ['Fire spreads from rat to rat', 'El fuego salta de rata en rata', 'p', 'contagio'], tBrasa: ['The ground burns for longer', 'El suelo arde más tiempo', 's', 'reloj'],
  dBal: ['Crossbow damage', 'Daño de la ballesta', 'x', 'ballesta'], vBal: ['Crossbow fire rate', 'Cadencia de la ballesta', 'p', 'reloj'], aBal: ['Bolt width', 'Anchura de la saeta', 'p', 'onda'], nBal: ['Bolts per shot', 'Saetas por disparo', 'n', 'ballesta'], critBal: ['Crossbow critical chance (x4)', 'Crítico de la ballesta (x4)', 'p', 'ojo'],
  dRayo: ['Lightning damage', 'Daño del rayo', 'x', 'centella'], nRayo: ['Rats each bolt jumps to', 'Ratas a las que salta cada rayo', 'n', 'cadena'], rRayo: ['Jump distance', 'Distancia de salto', 'p', 'onda'], cdRayo: ['Storm Rod recharge', 'Recarga de la vara', 'x', 'reloj'], rayos: ['Bolts per use', 'Rayos por uso', 'n', 'centella'], cielo: ['Bolts per minute that fall on their own', 'Rayos por minuto que caen solos', 'n', 'nube'],
  dBar: ['Keg damage', 'Daño del barril', 'x', 'explosion'], dBomba: ['Dynamite Rat explosion damage', 'Daño al explotar una dinamitera', 'x', 'explosion'], rBar: ['Keg blast size', 'Tamaño de la explosión', 'p', 'onda'], cdBar: ['Powder Keg recharge', 'Recarga del barril', 'x', 'reloj'], metralla: ['Small blasts around the keg', 'Explosiones pequeñas alrededor', 'n', 'eco'], barriles: ['Kegs per throw', 'Barriles por lanzamiento', 'n', 'barril'],
  dHielo: ['Frost damage', 'Daño de la escarcha', 'x', 'copo'], rHielo: ['Freezing area', 'Zona congelada', 'p', 'onda'], tHielo: ['Rats stay frozen for longer', 'Siguen congeladas más tiempo', 's', 'reloj'], cdHielo: ['Frost Flask recharge', 'Recarga del frasco de escarcha', 'x', 'reloj'], fragil: ['Damage taken by frozen rats', 'Daño que reciben las congeladas', 'p', 'corazon'], quiebra: ['Chance that a frozen rat shatters and hurts the rest', 'Probabilidad de que una congelada estalle en esquirlas', 'c', 'explosion'], helor: ['All rats are slower', 'Todas las ratas son más lentas', 'c', 'copo'],
  rQueso: ['Cheese attraction range', 'Alcance del olor del queso', 'p', 'onda'], tQueso: ['Cheese duration', 'Duración del queso', 's', 'reloj'], cdQueso: ['Cursed Cheese recharge', 'Recarga del queso', 'x', 'reloj'], dQueso: ['Rats eating the cheese are poisoned: share of poison damage', 'Las que comen se envenenan: parte del daño del veneno', 'p', 'gota'], oroQueso: ['Pay for rats killed around the cheese', 'Paga por las que mueran junto al queso', 'p', 'moneda'], finQueso: ['Times your damage when the cheese explodes', 'Veces tu daño al explotar el queso', 'n', 'explosion'], finHielo: ['Seconds the cheese freezes rats when it runs out', 'Segundos que congela el queso al acabarse', 's', 'copo'], finQuema: ['Seconds of burning ground when the cheese runs out', 'Segundos de suelo ardiendo al acabarse el queso', 's', 'fuego'], quesos: ['Cheeses per throw', 'Quesos por lanzamiento', 'n', 'queso'], dFestin: ['Cheese damage', 'Daño del queso', 'x', 'queso'], gula: ['Rats by the cheese take more damage', 'Las que comen reciben más daño', 'p', 'corazon'],
  golpe: ['Health removed by the bell', 'Vida que quita la campana', 'p', 'campana'], dCamp: ['Bell damage', 'Daño de la campana', 'x', 'campana'], cdCampana: ['Bell recharge', 'Recarga de la campana', 'x', 'reloj'], ecos: ['Extra tolls', 'Tañidos extra', 'n', 'eco'], aturde: ['The bell stuns', 'La campana aturde', 's', 'estrella'], euforia: ['Rats pay double after the bell', 'Tras la campana pagan el doble', 's', 'moneda'], recCamp: ['The bell recharges your other tools', 'La campana recarga las demás herramientas', 's', 'reloj'],
  campo: ['Rats at once', 'Ratas a la vez', 'p', 'queso'], llegada: ['Rats arrive faster', 'Las ratas llegan más rápido', 'p', 'tunel'], especial: ['Special rats', 'Ratas especiales', 'd', 'lazo'], pagoEsp: ['Special rats pay', 'Las especiales pagan', 'p', 'corona'], camada: ['Rats in each litter (they count and pay)', 'Ratas por camada (cuentan y pagan)', 'p', 'saco'], cuota: ['Rats per sector', 'Ratas por sector', 'x', 'libro'],
  paga: ['You are paid per rat', 'Te pagan por rata', 'x', 'moneda'], racha: ['Most extra pay for killing non-stop', 'Paga extra máxima por matar sin parar', 'p', 'rayo'], tRacha: ['The streak holds for longer', 'La racha aguanta más', 's', 'reloj'], fuera: ['Earnings while away', 'Ganancias mientras no juegas', 'p', 'libro'], horas: ['Hours that count while away', 'Horas que cuentan sin jugar', 'n', 'reloj'], pagoMano: ['Pay for what you kill yourself', 'Paga por lo que matas tú', 'p', 'mano'], pagoMaq: ['Pay for what your machines and beasts kill', 'Paga por lo que matan tus máquinas y bestias', 'p', 'engranaje'], interes: ['Coins gained when a sector is clean', 'Monedas que ganas al limpiar un sector', 'p', 'saco'], sellos: ['Seals per boss', 'Sellos por jefe', 'n', 'sello'], pJefe: ['Pay for bosses', 'Paga por los jefes', 'p', 'corona'], descuento: ['Cost of every upgrade', 'Coste de todas las mejoras', 'x', 'saco'], descHerr: ['Cost of tool upgrades', 'Coste de las mejoras de herramientas', 'x', 'saco'], descMaq: ['Cost of machine upgrades', 'Coste de las mejoras de máquinas', 'x', 'saco'],
};

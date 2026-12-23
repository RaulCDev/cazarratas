// Spanish texts for sectors and rats. English lives in logica.js; these replace it when the player picks Spanish. The skill tree keeps both in ramas.js.
export const es = () => ({
  sectores: [
    ['Valdeheno, Extramuros','Chabolas a la sombra de la muralla. Aquí empieza tu contrato.'],
    ['Taberna La Rata Coja','La clientela huyó. La cerveza sigue aquí, y las ratas también.'],
    ['La Gran Fundición','Las ratas de aquí duermen junto a los hornos.'],
    ['Cisternas Negras','El agua que bebe la ciudad. Mejor no pensarlo.'],
    ['Archivo de los Escribas','Mil años de papeles roídos.'],
    ['Catedral de la Santa Escoba','Las campanas llevan un siglo mudas: hay nidos dentro.'],
    ['Cubierta de La Polizona','Una nave de carga en pleno vuelo. Cada bodega que se abre trae otra plaga.'],
    ['Jardines Altos','Los nobles pagan bien por no verlas.'],
    ['Salón de Banquetes del Rey','La cima de la Aguja. El Rey Rata está cenando y no te ha invitado.'],
  ],
  otros: { 1: ['Hacinamiento Poniente','Cuatrocientos pisos de viviendas. Nadie recuerda el primero.'], 7: ['Plaza de la Coronación','Oro por todas partes, y ratas por todo el oro.'] },
  ratas: {
    comun: ['Rata común'],
    parda: ['Rata parda'],
    negra: ['Rata negra'],
    lazo: ['Rata del Lazo','Rosa, con un lazo en la cola. Paga 10 veces más y dispara la racha.'],
    dorada: ['Rata Coronada','Dorada y con corona. Paga 25 veces más.'],
    albina: ['Rata Espectral','Blanca, con bufanda azul. Corre muchísimo.'],
    bomba: ['Rata Dinamitera','Naranja, con cartuchos a la espalda. Explota al morir y se lleva a las demás.'],
    peste: ['Rata Apestada','Verde y con capucha. Suelta una nube de veneno al morir.'],
    ladrona: ['Rata Ladrona','Morada, con antifaz y saco. Si no la cazas en 12 segundos, escapa.'],
    sargento: ['Rata Sargento','Roja, con casco. Muy dura.'],
    rey: ['Rey Rata','Corona, capa y muy mal genio. Da un Sello del Gremio.'],
  },
});

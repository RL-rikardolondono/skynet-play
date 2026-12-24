/* SkyNet Play · Juegos propios (sin salir de la app). Triqui y Memoria gratis; los demás con Plus */
(function(){
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plus=()=>!!(window.esPlus&&esPlus());
const J=[
 {id:'triqui',t:'Triqui',d:'Tres en raya contra la máquina',g:1},
 {id:'trivia',t:'Trivia de cultura y cine',d:'Preguntas con reloj, récords y reto del día',g:1},
 {id:'memoria',t:'Memoria',d:'Encuentre las parejas'},
 {id:'2048',t:'2048',d:'Una los números hasta llegar a 2048'},
 {id:'culebra',t:'Culebrita',d:'Coma y crezca sin chocar'},
 {id:'sudoku',t:'Sudoku',d:'El clásico de números'},
 {id:'minas',t:'Buscaminas',d:'Descubra el campo sin pisar minas'},
 {id:'ajedrez',t:'Ajedrez',d:'Juegue contra la máquina'},
 {id:'sopa',t:'Sopa de letras',d:'Encuentre las palabras escondidas'},
 {id:'ahorcado',t:'Ahorcado',d:'Adivine la palabra letra por letra'},
 {id:'cuatro',t:'Cuatro en línea',d:'Alinee cuatro fichas antes que la máquina'},
 {id:'ladrillos',t:'Rompe ladrillos',d:'Rebote la pelota y rompa todo'},
 {id:'bloques',t:'Bloques',d:'Encaje las piezas y complete líneas'},
 {id:'simon',t:'Simón dice',d:'Repita la secuencia de colores'},
 {id:'puzzle',t:'Rompecabezas 15',d:'Ordene los números del 1 al 15'},
 {id:'calculo',t:'Cálculo rápido',d:'Sume, reste y multiplique contra el reloj'},
 {id:'tablas',t:'Tablas de multiplicar',d:'Practique las tablas del 1 al 12'},
 {id:'cruci',t:'Crucigrama de números',d:'Llene la cuadrícula para que den las sumas'},
 {id:'secuencias',t:'Secuencias',d:'¿Qué número sigue?'},
 {id:'adivina',t:'Adivina el número',d:'Encuentre el número secreto del 1 al 100'},
 {id:'magico',t:'Cuadro mágico',d:'Todas las filas, columnas y diagonales suman igual'},
 {id:'palabra',t:'Palabra secreta',d:'Adivine la palabra de 5 letras en 6 intentos'},
 {id:'acertijos',t:'Acertijos',d:'Adivinanzas de toda la vida'}];
const IMG={triqui:'jg-triqui',memoria:'jg-memoria','2048':'jg-2048',culebra:'jg-culebra',sudoku:'jg-sudoku',minas:'jg-minas',ajedrez:'jg-ajedrez',sopa:'jg-sopa',ahorcado:'jg-ahorcado',cuatro:'jg-cuatro',ladrillos:'jg-ladrillos',bloques:'jg-bloques',simon:'jg-simon',puzzle:'jg-puzzle',calculo:'jg-calculo',tablas:'jg-tablas',cruci:'jg-cruci',secuencias:'jg-secuencias',adivina:'jg-adivina',magico:'jg-magico',palabra:'jg-palabra',acertijos:'jg-acertijos'};
const EMJ={trivia:'🧠',triqui:'⭕',memoria:'🃏','2048':'🔢',culebra:'🐍',sudoku:'9️⃣',minas:'💣',ajedrez:'♟️',sopa:'🔤',ahorcado:'🪢',cuatro:'🔴',ladrillos:'🧱',bloques:'🟦',simon:'🎵',puzzle:'🧩',calculo:'➕',tablas:'✖️',cruci:'🧮',secuencias:'🔁',adivina:'❓',magico:'✨',palabra:'📝',acertijos:'💡'};
function tarjeta(j){const lock=!j.g&&!plus();return `<div class="tarjeta" data-juego="${j.id}" tabindex="0"><div class="img jlimpio"><span class="tag">🎮 ${j.g?'GRATIS':'JUEGO'}</span>${lock?'<span class="plusMini">PLUS</span>':''}<span class="jem">${EMJ[j.id]||'🎮'}</span></div><div class="nom">${esc(j.t)}</div><div class="det">${j.g?'Gratis para todos':'SkyNet Play Plus'}</div></div>`;}
window.spJuegosTarjetas=()=>J.map(tarjeta);
window.spJuegos=()=>`${!plus()?'<div class="plusAviso">🔒 <b>Plan gratis: Triqui y Trivia.</b> Los otros '+(J.length-2)+' juegos son parte de <b>SkyNet Play Plus</b>.</div>':''}<section class="fila"><h2>🎮 Juegos <small>${J.length} juegos · sin anuncios</small></h2><div class="rejilla">${J.map(tarjeta).join('')}</div></section>`;
// ventana
const O=document.createElement('div');O.id='juegoV';O.innerHTML='<div class="jcab"><button class="jx jatras" aria-label="Regresar" title="Regresar">‹</button><button class="jx jinic" aria-label="Ir al Inicio" title="Inicio">⌂</button><b></b><span class="jinfo"></span><button class="jnuevo">↻ Nuevo</button><button class="jx jcerrar" aria-label="Cerrar">✕</button></div><div class="jarea"></div>';document.body.appendChild(O);
const A=O.querySelector('.jarea'),INFO=O.querySelector('.jinfo');let actual=null,limpiar=null;
function cerrar(hist){const ab=O.classList.contains('on');O.classList.remove('on');if(ab&&!hist&&history.state&&history.state.sp==='juego'){try{history.back()}catch(e){}}if(limpiar)limpiar();limpiar=null;A.innerHTML='';document.body.style.overflow='';}
O.querySelector('.jcerrar').onclick=()=>cerrar();O.querySelector('.jatras').onclick=()=>cerrar();O.querySelector('.jinic').onclick=()=>{cerrar();setTimeout(()=>{window.ir&&ir('Inicio');scrollTo(0,0);},150);};addEventListener('popstate',()=>{if(O.classList.contains('on'))cerrar(true);});O.querySelector('.jnuevo').onclick=()=>abrir(actual);
addEventListener('keydown',e=>{if(e.key==='Escape'&&O.classList.contains('on'))cerrar();});
function abrir(id){const j=J.find(x=>x.id===id);if(!j)return;try{window.contar&&contar('juego',id)}catch(e){}if(!j.g&&!plus()){window.spRequierePlus&&spRequierePlus('Juego: '+j.t);return;}
 if(limpiar)limpiar();limpiar=null;actual=id;if(!O.classList.contains('on')){try{history.pushState({sp:'juego'},'')}catch(e){}}O.querySelector('.jcab b').textContent='🎮 '+j.t;INFO.textContent='';A.innerHTML='';O.classList.add('on');document.body.style.overflow='hidden';
 try{window.toast&&0;}catch(e){}JUEGOS[id]();}
document.addEventListener('click',e=>{const t=e.target.closest('[data-juego]');if(!t)return;e.preventDefault();e.stopPropagation();abrir(t.dataset.juego);},true);
const fin=(txt)=>{INFO.textContent=txt;};
const JUEGOS={
 trivia(){const CINE=[
 ['¿Quién dirigió «Titanic» (1997)?','James Cameron',['James Cameron','Steven Spielberg','Ridley Scott','Christopher Nolan']],
 ['¿Qué película ganó el Óscar a mejor película en 1973 con Marlon Brando como protagonista?','El padrino',['El padrino','Cabaret','Tiburón','Rocky']],
 ['¿En qué película aparece el personaje Forrest Gump?','Forrest Gump',['Forrest Gump','Náufrago','Big','Philadelphia']],
 ['¿Quién interpretó a Jack Sparrow en «Piratas del Caribe»?','Johnny Depp',['Johnny Depp','Orlando Bloom','Brad Pitt','Keanu Reeves']],
 ['¿Qué director mexicano ganó el Óscar a mejor director por «Gravity»?','Alfonso Cuarón',['Alfonso Cuarón','Guillermo del Toro','Alejandro G. Iñárritu','Luis Buñuel']],
 ['¿Cuál fue la primera película animada de largometraje de Disney (1937)?','Blancanieves y los siete enanitos',['Blancanieves y los siete enanitos','Pinocho','Bambi','Cenicienta']],
 ['¿Qué actor protagonizó «Tiempos modernos» (1936)?','Charles Chaplin',['Charles Chaplin','Buster Keaton','Harold Lloyd','Cantinflas']],
 ['¿Cómo se llamaba el famoso cómico mexicano Mario Moreno?','Cantinflas',['Cantinflas','Tin Tan','Chespirito','Clavillazo']],
 ['¿En qué ciudad se entregan los premios Óscar?','Los Ángeles',['Los Ángeles','Nueva York','Las Vegas','Chicago']],
 ['¿En qué país se celebra el Festival de Cannes?','Francia',['Francia','Italia','España','Bélgica']],
 ['¿Qué festival de cine entrega el «León de Oro»?','Festival de Venecia',['Festival de Venecia','Festival de Cannes','Festival de Berlín','Festival de San Sebastián']],
 ['¿Qué película colombiana fue nominada al Óscar a mejor película extranjera en 2016?','El abrazo de la serpiente',['El abrazo de la serpiente','La vendedora de rosas','Pájaros de verano','María llena eres de gracia']],
 ['¿Quién dirigió «El laberinto del fauno»?','Guillermo del Toro',['Guillermo del Toro','Pedro Almodóvar','Alfonso Cuarón','Juan José Campanella']],
 ['¿Qué película argentina ganó el Óscar a mejor película extranjera en 2010?','El secreto de sus ojos',['El secreto de sus ojos','Relatos salvajes','Nueve reinas','La historia oficial']],
 ['¿Qué director español hizo «Todo sobre mi madre»?','Pedro Almodóvar',['Pedro Almodóvar','Alejandro Amenábar','Luis Buñuel','Carlos Saura']],
 ['¿En qué saga aparece Darth Vader?','La guerra de las galaxias',['La guerra de las galaxias','Star Trek','Alien','Dune']],
 ['¿Qué película de 1993 trata de dinosaurios clonados en un parque?','Parque Jurásico',['Parque Jurásico','King Kong','Godzilla','Mundo perdido']],
 ['¿Quién interpretó a Rocky Balboa?','Sylvester Stallone',['Sylvester Stallone','Arnold Schwarzenegger','Bruce Willis','Mel Gibson']],
 ['¿Qué actor dijo «Volveré» en «Terminator»?','Arnold Schwarzenegger',['Arnold Schwarzenegger','Sylvester Stallone','Jean-Claude Van Damme','Chuck Norris']],
 ['¿Cuántas películas tiene la trilogía original de «El señor de los anillos» de Peter Jackson?','3',['3','2','4','6']],
 ['¿En qué país se filmó «El señor de los anillos»?','Nueva Zelanda',['Nueva Zelanda','Australia','Irlanda','Canadá']],
 ['¿Quién dirigió «Psicosis» (1960)?','Alfred Hitchcock',['Alfred Hitchcock','Orson Welles','Billy Wilder','Stanley Kubrick']],
 ['¿Qué película de Orson Welles empieza con la palabra «Rosebud»?','El ciudadano Kane',['El ciudadano Kane','Casablanca','Lo que el viento se llevó','El tercer hombre']],
 ['¿En qué ciudad transcurre «Casablanca»?','Casablanca',['Casablanca','París','Lisboa','El Cairo']],
 ['¿Cuál fue la primera película sonora larga, estrenada en 1927?','El cantante de jazz',['El cantante de jazz','Metrópolis','Amanecer','El maquinista de la General']],
 ['¿Qué película muda alemana de 1927 mostraba una ciudad del futuro?','Metrópolis',['Metrópolis','Nosferatu','El gabinete del doctor Caligari','M, el vampiro de Düsseldorf']],
 ['¿Qué actriz protagonizó «Desayuno con diamantes»?','Audrey Hepburn',['Audrey Hepburn','Marilyn Monroe','Grace Kelly','Elizabeth Taylor']],
 ['¿Qué película de Pixar fue la primera hecha totalmente por computadora (1995)?','Toy Story',['Toy Story','Bichos','Monsters, Inc.','Buscando a Nemo']],
 ['¿Cómo se llama el pez payaso de «Buscando a Nemo» que busca a su hijo?','Marlin',['Marlin','Dory','Gill','Bruce']],
 ['¿Qué película de Pixar está ambientada en el Día de Muertos de México?','Coco',['Coco','Encanto','El libro de la vida','Ferdinand']],
 ['¿En qué país está inspirada la película de Disney «Encanto»?','Colombia',['Colombia','México','Perú','Venezuela']],
 ['¿Quién compuso la música de «Tiburón» y «La guerra de las galaxias»?','John Williams',['John Williams','Hans Zimmer','Ennio Morricone','Howard Shore']],
 ['¿Qué compositor italiano hizo la música de «El bueno, el malo y el feo»?','Ennio Morricone',['Ennio Morricone','Nino Rota','John Williams','Vangelis']],
 ['¿Qué actor interpretó al Joker en «El caballero de la noche» (2008)?','Heath Ledger',['Heath Ledger','Jack Nicholson','Joaquin Phoenix','Jared Leto']],
 ['¿Qué película de 1999 tiene a Neo como protagonista?','Matrix',['Matrix','El club de la pelea','Inception','Blade Runner']],
 ['¿Quién dirigió «Origen» (Inception) y «Interestelar»?','Christopher Nolan',['Christopher Nolan','Denis Villeneuve','James Cameron','Ridley Scott']],
 ['¿Qué barco se hunde en la película de 1997 de James Cameron?','Titanic',['Titanic','Lusitania','Britannic','Poseidón']],
 ['¿Qué película surcoreana ganó el Óscar a mejor película en 2020?','Parásitos',['Parásitos','Oldboy','Minari','Burning']],
 ['¿Cómo se llama el mago protagonista de la saga escrita por J. K. Rowling?','Harry Potter',['Harry Potter','Merlín','Gandalf','Percy Jackson']],
 ['¿Qué arqueólogo de cine usa sombrero y látigo?','Indiana Jones',['Indiana Jones','Allan Quatermain','Lara Croft','Rick O\'Connell']],
 ['¿Qué actor colombiano-estadounidense interpretó a Bruno en la voz original de «Encanto»?','John Leguizamo',['John Leguizamo','Manolo Cardona','Juan Pablo Raba','Diego Luna']],
 ['¿Qué actriz colombiana protagonizó la serie «Modern Family» como Gloria?','Sofía Vergara',['Sofía Vergara','Catalina Sandino','Paola Turbay','Carolina Gómez']],
 ['¿Qué actriz colombiana fue nominada al Óscar por «María llena eres de gracia»?','Catalina Sandino Moreno',['Catalina Sandino Moreno','Sofía Vergara','Angie Cepeda','Margarita Rosa de Francisco']],
 ['¿Qué director colombiano hizo «La vendedora de rosas»?','Víctor Gaviria',['Víctor Gaviria','Ciro Guerra','Sergio Cabrera','Dago García']],
 ['¿Qué película de Sergio Cabrera trata de vecinos que defienden su casa en Bogotá?','La estrategia del caracol',['La estrategia del caracol','Golpe de estadio','Águilas no cazan moscas','Técnicas de duelo']],
 ['¿Qué actor protagonizó «El Chavo del 8»?','Roberto Gómez Bolaños',['Roberto Gómez Bolaños','Carlos Villagrán','Ramón Valdés','Edgar Vivar']],
 ['¿Qué novela colombiana de 1999 tuvo como protagonista a Beatriz Pinzón?','Yo soy Betty, la fea',['Yo soy Betty, la fea','Café con aroma de mujer','Pedro el escamoso','Las aguas mansas']],
 ['¿Quién interpretó a Betty en «Yo soy Betty, la fea»?','Ana María Orozco',['Ana María Orozco','Margarita Rosa de Francisco','Sofía Vergara','Danna García']],
 ['¿Qué actriz protagonizó «Café con aroma de mujer» (1994) como Gaviota?','Margarita Rosa de Francisco',['Margarita Rosa de Francisco','Ana María Orozco','Amparo Grisales','Carolina Gómez']],
 ['¿Qué novela colombiana tenía como protagonista a Pedro Coral Tavera?','Pedro el escamoso',['Pedro el escamoso','Betty la fea','Pasión de gavilanes','Los Reyes']],
 ['¿En qué película de 1939 aparece Escarlata O\'Hara?','Lo que el viento se llevó',['Lo que el viento se llevó','El mago de Oz','Rebeca','Cumbres borrascosas']],
 ['¿Qué niña viaja al mundo de Oz en «El mago de Oz»?','Dorothy',['Dorothy','Alicia','Wendy','Heidi']],
 ['¿Qué superhéroe es Bruce Wayne?','Batman',['Batman','Superman','Iron Man','Flash']],
 ['¿Qué superhéroe es Clark Kent?','Superman',['Superman','Batman','Spider-Man','Linterna Verde']],
 ['¿Qué estudio japonés hizo «El viaje de Chihiro»?','Studio Ghibli',['Studio Ghibli','Toei Animation','Pixar','Madhouse']],
 ['¿Qué película de animación ganó el Óscar en 2003, del director Hayao Miyazaki?','El viaje de Chihiro',['El viaje de Chihiro','Mi vecino Totoro','La princesa Mononoke','El castillo ambulante']],
 ['¿Qué película de 1975 hizo que mucha gente temiera meterse al mar?','Tiburón',['Tiburón','Orca','Piraña','Abismo']],
 ['¿Qué actor interpretó a Vito Corleone joven en «El padrino II»?','Robert De Niro',['Robert De Niro','Al Pacino','Marlon Brando','Joe Pesci']],
 ['¿Qué película de 1994 dirigió Quentin Tarantino y ganó la Palma de Oro?','Tiempos violentos (Pulp Fiction)',['Tiempos violentos (Pulp Fiction)','Perros de reserva','Kill Bill','Jackie Brown']],
 ['¿Qué actor ganó el Óscar por «El renacido» (2016)?','Leonardo DiCaprio',['Leonardo DiCaprio','Tom Hardy','Matt Damon','Michael Fassbender']]];
 const CULT=[
 ['¿Quién escribió «Cien años de soledad»?','Gabriel García Márquez',['Gabriel García Márquez','Mario Vargas Llosa','Julio Cortázar','Jorge Luis Borges']],
 ['¿En qué año recibió García Márquez el Premio Nobel de Literatura?','1982',['1982','1972','1990','1967']],
 ['¿Cómo se llama el pueblo ficticio de «Cien años de soledad»?','Macondo',['Macondo','Comala','Santa María','Yoknapatawpha']],
 ['¿Quién escribió «Don Quijote de la Mancha»?','Miguel de Cervantes',['Miguel de Cervantes','Lope de Vega','Francisco de Quevedo','Calderón de la Barca']],
 ['¿Quién escribió «María», novela romántica colombiana de 1867?','Jorge Isaacs',['Jorge Isaacs','José Asunción Silva','Tomás Carrasquilla','Eustasio Rivera']],
 ['¿Qué novela de José Eustasio Rivera trata de la selva y las caucherías?','La vorágine',['La vorágine','María','Doña Bárbara','La casa grande']],
 ['¿Qué pintor y escultor colombiano es famoso por sus figuras voluminosas?','Fernando Botero',['Fernando Botero','Alejandro Obregón','Omar Rayo','Débora Arango']],
 ['¿Quién pintó «La Gioconda» o «Mona Lisa»?','Leonardo da Vinci',['Leonardo da Vinci','Miguel Ángel','Rafael','Botticelli']],
 ['¿Quién pintó la bóveda de la Capilla Sixtina?','Miguel Ángel',['Miguel Ángel','Leonardo da Vinci','Rafael','Tiziano']],
 ['¿Qué pintor español hizo el «Guernica»?','Pablo Picasso',['Pablo Picasso','Salvador Dalí','Joan Miró','Francisco de Goya']],
 ['¿En qué museo está «La Gioconda»?','Museo del Louvre',['Museo del Louvre','Museo del Prado','Museos Vaticanos','Galería Uffizi']],
 ['¿Qué pintor holandés hizo «La noche estrellada»?','Vincent van Gogh',['Vincent van Gogh','Rembrandt','Johannes Vermeer','Piet Mondrian']],
 ['¿Qué pintora mexicana es famosa por sus autorretratos?','Frida Kahlo',['Frida Kahlo','Remedios Varo','Leonora Carrington','María Izquierdo']],
 ['¿Quién compuso la «Novena Sinfonía» con el «Himno a la alegría»?','Ludwig van Beethoven',['Ludwig van Beethoven','Wolfgang Amadeus Mozart','Johann Sebastian Bach','Franz Schubert']],
 ['¿Quién compuso «Las cuatro estaciones»?','Antonio Vivaldi',['Antonio Vivaldi','Johann Sebastian Bach','Georg Friedrich Händel','Joseph Haydn']],
 ['¿De qué país es originario el tango?','Argentina y Uruguay',['Argentina y Uruguay','España','Cuba','Brasil']],
 ['¿Qué ritmo es típico de Valledupar, con acordeón, caja y guacharaca?','Vallenato',['Vallenato','Cumbia','Bambuco','Joropo']],
 ['¿Qué cantante colombiano es conocido como «El Joe»?','Joe Arroyo',['Joe Arroyo','Diomedes Díaz','Carlos Vives','Fruko']],
 ['¿Cuál es la capital de Colombia?','Bogotá',['Bogotá','Medellín','Cali','Cartagena']],
 ['¿Cuál es la ciudad más antigua de Colombia, fundada en 1525?','Santa Marta',['Santa Marta','Cartagena','Bogotá','Popayán']],
 ['¿Cuál es el río más largo de Colombia?','Río Magdalena',['Río Magdalena','Río Cauca','Río Atrato','Río Meta']],
 ['¿Cuál es la montaña más alta de Colombia?','Pico Cristóbal Colón',['Pico Cristóbal Colón','Nevado del Ruiz','Nevado del Huila','Nevado del Tolima']],
 ['¿Cuál es la flor nacional de Colombia?','La orquídea',['La orquídea','La rosa','El girasol','El clavel']],
 ['¿Cuál es el ave nacional de Colombia?','El cóndor de los Andes',['El cóndor de los Andes','El colibrí','El águila arpía','El tucán']],
 ['¿En qué año se firmó la independencia de Colombia el 20 de julio?','1810',['1810','1819','1821','1830']],
 ['¿Qué batalla de 1819 selló la independencia de la Nueva Granada?','Batalla de Boyacá',['Batalla de Boyacá','Batalla de Ayacucho','Batalla de Carabobo','Batalla de Pichincha']],
 ['¿Quién es conocido como «El Libertador»?','Simón Bolívar',['Simón Bolívar','Francisco de Paula Santander','José de San Martín','Antonio Nariño']],
 ['¿Cuál es el planeta más grande del sistema solar?','Júpiter',['Júpiter','Saturno','Neptuno','La Tierra']],
 ['¿Cuál es el planeta más cercano al Sol?','Mercurio',['Mercurio','Venus','Marte','La Tierra']],
 ['¿Cuántos continentes se cuentan tradicionalmente en el modelo de cinco continentes?','5',['5','6','7','4']],
 ['¿Cuál es el océano más grande del mundo?','Océano Pacífico',['Océano Pacífico','Océano Atlántico','Océano Índico','Océano Ártico']],
 ['¿Cuál es el río más caudaloso del mundo?','Río Amazonas',['Río Amazonas','Río Nilo','Río Misisipi','Río Yangtsé']],
 ['¿Cuál es la capital de Italia?','Roma',['Roma','Milán','Venecia','Florencia']],
 ['¿Cuál es la capital de Japón?','Tokio',['Tokio','Osaka','Kioto','Hiroshima']],
 ['¿En qué país están las pirámides de Guiza?','Egipto',['Egipto','México','Perú','Sudán']],
 ['¿En qué país está Machu Picchu?','Perú',['Perú','Bolivia','Ecuador','Chile']],
 ['¿Qué civilización construyó Chichén Itzá?','Los mayas',['Los mayas','Los aztecas','Los incas','Los olmecas']],
 ['¿En qué año llegó Cristóbal Colón a América?','1492',['1492','1500','1453','1519']],
 ['¿Cuántos lados tiene un hexágono?','6',['6','5','7','8']],
 ['¿Cuál es el símbolo químico del oro?','Au',['Au','Ag','Or','Go']],
 ['¿Cuál es el símbolo químico del agua?','H₂O',['H₂O','CO₂','O₂','NaCl']],
 ['¿Qué gas necesitan las plantas para hacer la fotosíntesis?','Dióxido de carbono',['Dióxido de carbono','Oxígeno','Nitrógeno','Helio']],
 ['¿Cuántos huesos tiene el cuerpo humano adulto?','206',['206','186','226','250']],
 ['¿Cuál es el órgano más grande del cuerpo humano?','La piel',['La piel','El hígado','El cerebro','Los pulmones']],
 ['¿Qué científico formuló la teoría de la relatividad?','Albert Einstein',['Albert Einstein','Isaac Newton','Galileo Galilei','Nikola Tesla']],
 ['¿Quién fue el primer ser humano en pisar la Luna?','Neil Armstrong',['Neil Armstrong','Buzz Aldrin','Yuri Gagarin','John Glenn']],
 ['¿En qué año llegó el ser humano a la Luna?','1969',['1969','1961','1972','1975']],
 ['¿Quién escribió «Romeo y Julieta»?','William Shakespeare',['William Shakespeare','Charles Dickens','Oscar Wilde','Lope de Vega']],
 ['¿Quién escribió «El principito»?','Antoine de Saint-Exupéry',['Antoine de Saint-Exupéry','Julio Verne','Victor Hugo','Alejandro Dumas']],
 ['¿Quién escribió «Veinte mil leguas de viaje submarino»?','Julio Verne',['Julio Verne','H. G. Wells','Arthur Conan Doyle','Emilio Salgari']],
 ['¿Qué poeta chileno ganó el Nobel en 1971 y escribió «Veinte poemas de amor»?','Pablo Neruda',['Pablo Neruda','Gabriela Mistral','Vicente Huidobro','Nicanor Parra']],
 ['¿Qué poeta chilena fue la primera latinoamericana en ganar el Nobel de Literatura?','Gabriela Mistral',['Gabriela Mistral','Alfonsina Storni','Juana de Ibarbourou','Sor Juana Inés de la Cruz']],
 ['¿Cada cuántos años se celebra el Mundial de fútbol masculino?','4',['4','2','3','5']],
 ['¿Qué país ha ganado más Copas del Mundo de fútbol?','Brasil',['Brasil','Alemania','Italia','Argentina']],
 ['¿Qué futbolista colombiano ganó la Bota de Oro del Mundial 2014?','James Rodríguez',['James Rodríguez','Radamel Falcao','Carlos Valderrama','Juan Cuadrado']],
 ['¿Qué ciclista colombiano ganó el Tour de Francia en 2019?','Egan Bernal',['Egan Bernal','Nairo Quintana','Rigoberto Urán','Lucho Herrera']],
 ['¿Qué pesista colombiana ganó la primera medalla de oro olímpica de Colombia (Sídney 2000)?','María Isabel Urrutia',['María Isabel Urrutia','Mariana Pajón','Caterine Ibargüen','Ximena Restrepo']],
 ['¿En qué ciudad se realiza el Carnaval más famoso de Colombia, patrimonio de la UNESCO?','Barranquilla',['Barranquilla','Cartagena','Pasto','Santa Marta']],
 ['¿Cuál es el idioma con más hablantes nativos en el mundo?','Chino mandarín',['Chino mandarín','Inglés','Español','Hindi']],
 ['¿Cuántas cuerdas tiene una guitarra clásica normal?','6',['6','4','5','12']]];
 const LS2={get(){try{return JSON.parse(localStorage.getItem('sp_trivia')||'{}')}catch(e){return {}}},set(v){try{localStorage.setItem('sp_trivia',JSON.stringify(v))}catch(e){}}};
 let lim=null;limpiar=()=>{clearInterval(lim)};
 const hoy=new Date().toISOString().slice(0,10);
 const rnd=seed=>{let h=2166136261;for(const c of seed){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return ()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)/4294967296;};};
 const menu=()=>{clearInterval(lim);const d=LS2.get();const r=d.reto&&d.reto.f===hoy?d.reto.p:null;
  A.innerHTML=`<div class="trv"><div class="acq">🧠 Trivia de cultura y cine</div><p class="jayuda">10 preguntas · 15 segundos cada una · más rápido, más puntos</p>
  <div class="mops trvm"><button data-m="reto">📅 Reto del día${r!=null?' · hecho: '+r+' pts':''}</button><button data-m="cine">🎬 Cine y televisión</button><button data-m="cultura">📚 Cultura general</button><button data-m="mixta">🔀 Mezcla de todo</button></div>
  <p class="jayuda">🏆 Récords: Cine ${d.cine||0} · Cultura ${d.cultura||0} · Mezcla ${d.mixta||0}${d.racha?' · Racha de retos: '+d.racha+' días':''}</p></div>`;fin('Escoja un modo');};
 const jugar=m=>{let base=m==='cine'?CINE:m==='cultura'?CULT:[...CINE,...CULT];const r=m==='reto'?rnd('trv'+hoy):Math.random;
  const orden=[...base].map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,10);let n=0,pts=0,ok=0,t=15;
  const pinta=()=>{clearInterval(lim);if(n>=10){const d=LS2.get();let rec=false;if(m==='reto'){if(!(d.reto&&d.reto.f===hoy)){const ay=new Date(Date.now()-864e5).toISOString().slice(0,10);d.racha=d.reto&&d.reto.f===ay?(d.racha||0)+1:1;d.reto={f:hoy,p:pts};if(pts>0&&window.spGanar)spGanar('trivia');}}else if(pts>(d[m]||0)){d[m]=pts;rec=true;}LS2.set(d);
    A.innerHTML=`<div class="mq">${pts} puntos</div><p class="jayuda">${ok} de 10 correctas${rec?' · ¡Nuevo récord! 🏆':''}${m==='reto'?' · Vuelva mañana por otro reto 📅':''}</p><div class="mops trvm"><button data-m="${m==='reto'?'mixta':m}">↻ Jugar otra vez</button><button data-m="menu">☰ Menú de la trivia</button></div>`;fin('Terminó: '+pts+' puntos');return;}
   const q=orden[n],ops=[...q[2]].sort(()=>Math.random()-.5);t=15;
   A.innerHTML=`<div class="trvbar"><i style="width:100%"></i></div><div class="acq">${esc(q[0])}</div><div class="mops">${ops.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
   const bar=A.querySelector('.trvbar i');fin(`Pregunta ${n+1} de 10 · ${pts} pts · ⏱ ${t}`);
   lim=setInterval(()=>{t--;bar.style.width=(t/15*100)+'%';fin(`Pregunta ${n+1} de 10 · ${pts} pts · ⏱ ${Math.max(t,0)}`);if(t<=0){clearInterval(lim);responder(null);}},1000);};
  const responder=b=>{const r=orden[n][1];A.querySelectorAll('[data-o]').forEach(x=>x.disabled=true);if(b&&b.dataset.o===r){ok++;pts+=100+t*10;b.classList.add('ok');}else{if(b)b.classList.add('no');const c=[...A.querySelectorAll('[data-o]')].find(x=>x.dataset.o===r);c&&c.classList.add('ok');}n++;setTimeout(pinta,1400);};
  A.onclick=e=>{const mb=e.target.closest('[data-m]');if(mb){mb.dataset.m==='menu'?menu():jugar(mb.dataset.m);return;}const b=e.target.closest('[data-o]');if(!b||b.disabled)return;clearInterval(lim);responder(b);};pinta();};
 A.onclick=e=>{const mb=e.target.closest('[data-m]');if(mb&&mb.dataset.m!=='menu')jugar(mb.dataset.m);};menu();},
 triqui(){let b=Array(9).fill(''),fin2=false;const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const gana=(x)=>{for(const[a,c,d]of L)if(x[a]&&x[a]===x[c]&&x[a]===x[d])return x[a];return x.every(Boolean)?'E':'';};
  const mm=(x,t)=>{const w=gana(x);if(w==='O')return 10;if(w==='X')return -10;if(w==='E')return 0;let best=t==='O'?-99:99;for(let i=0;i<9;i++)if(!x[i]){x[i]=t;const v=mm(x,t==='O'?'X':'O');x[i]='';best=t==='O'?Math.max(best,v):Math.min(best,v);}return best;};
  const pinta=()=>{A.innerHTML=`<div class="tq">${b.map((v,i)=>`<button data-i="${i}" class="${v}">${v==='X'?'✕':v==='O'?'◯':''}</button>`).join('')}</div>`;};
  const fn=()=>{const w=gana(b);if(w){fin2=true;fin(w==='X'?'¡Usted ganó! 🎉':w==='O'?'Ganó la máquina':'Empate');}return w;};
  A.onclick=e=>{const t=e.target.closest('[data-i]');if(!t||fin2)return;const i=+t.dataset.i;if(b[i])return;b[i]='X';pinta();if(fn())return;
   let bi=-1,bv=-99;for(let k=0;k<9;k++)if(!b[k]){b[k]='O';const v=mm(b,'X')+(Math.random()<.15?-1:0);b[k]='';if(v>bv){bv=v;bi=k;}}b[bi]='O';setTimeout(()=>{pinta();fn();},250);};
  pinta();fin('Usted juega con ✕');},
 memoria(){const TODOS=['🍎','🐶','🚀','🌈','🐱','⚽','🎈','🦋','🍕','🐢','🎸','🌻','🦁','🍉','🚗','⭐','🐙','🎁','🦉','🍓','🐘','⛵','🔔','🌙'];
  const NIV={'Fácil':[6,3],'Medio':[8,4],'Difícil':[12,6],'Experto':[18,6]};const niv=(()=>{try{return localStorage.getItem('sp_memniv')||'Medio'}catch(e){return 'Medio'}})();const [np,col]=NIV[niv]||NIV['Medio'];
  const E=[...TODOS].sort(()=>Math.random()-.5).slice(0,np);let c=[...E,...E].sort(()=>Math.random()-.5),ab=[],ok=new Set(),mov=0,t0=0,tm=null;const seg=()=>t0?Math.floor((Date.now()-t0)/1000):0;
  const pinta=()=>{A.innerHTML=`<div class="snum">${Object.keys(NIV).map(k=>`<button data-niv="${k}" class="${k===niv?'on':''}">${k}</button>`).join('')}</div><div class="mem" style="grid-template-columns:repeat(${col},1fr);width:min(94vw,${col*92}px)">${c.map((v,i)=>`<button data-i="${i}" class="${ok.has(i)||ab.includes(i)?'v':''}" style="font-size:${col>4?'26px':'34px'}">${ok.has(i)||ab.includes(i)?v:'❔'}</button>`).join('')}</div>`;info();};
  const info=()=>fin(`${niv} · Movimientos: ${mov} · ⏱ ${seg()} s`+(ok.size===c.length?' · ¡Ganó! 🎉':''));
  A.onclick=e=>{const nv=e.target.closest('[data-niv]');if(nv){clearInterval(tm);try{localStorage.setItem('sp_memniv',nv.dataset.niv)}catch(x){}JUEGOS.memoria();return;}
   const t=e.target.closest('[data-i]');if(!t)return;const i=+t.dataset.i;if(ok.has(i)||ab.includes(i)||ab.length===2)return;if(!t0){t0=Date.now();tm=setInterval(()=>{if(!A.querySelector(".mem")||!document.getElementById("juegoV")?.classList.contains("on")||ok.size===c.length)return clearInterval(tm);info();},1000);}ab.push(i);pinta();
   if(ab.length===2){mov++;const[a,b2]=ab;if(c[a]===c[b2]){ok.add(a);ok.add(b2);ab=[];if(ok.size===c.length)clearInterval(tm);pinta();}else setTimeout(()=>{ab=[];pinta();},niv==='Experto'?600:800);}};pinta();},
 '2048'(){let g=Array(16).fill(0),pts=0;const nuevo=()=>{const v=g.map((x,i)=>x?-1:i).filter(i=>i>=0);if(v.length)g[v[Math.floor(Math.random()*v.length)]]=Math.random()<.9?2:4;};nuevo();nuevo();
  const pinta=()=>{A.innerHTML=`<div class="g48">${g.map(v=>`<div class="c v${v}">${v||''}</div>`).join('')}</div><p class="jayuda">Use las flechas del teclado o deslice el dedo</p>`;fin('Puntos: '+pts);};
  const mover=d=>{let cambio=false;for(let k=0;k<4;k++){let idx=[0,1,2,3].map(j=>d==='l'?k*4+j:d==='r'?k*4+3-j:d==='u'?j*4+k:(3-j)*4+k);let fila=idx.map(i=>g[i]).filter(Boolean);for(let j=0;j<fila.length-1;j++)if(fila[j]===fila[j+1]){fila[j]*=2;pts+=fila[j];fila.splice(j+1,1);}while(fila.length<4)fila.push(0);idx.forEach((i,j)=>{if(g[i]!==fila[j])cambio=true;g[i]=fila[j];});}
   if(cambio){nuevo();pinta();if(g.includes(2048))fin('¡Llegó a 2048! 🎉 Puntos: '+pts);}};
  const k=e=>{const m={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.key];if(m){e.preventDefault();mover(m);}};addEventListener('keydown',k);
  let sx,sy;const ts=e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},te=e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<30)return;mover(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u'));};
  A.addEventListener('touchstart',ts,{passive:true});A.addEventListener('touchend',te);limpiar=()=>{removeEventListener('keydown',k);};pinta();},
 culebra(){A.innerHTML='<canvas width="400" height="400" class="cv"></canvas><div class="dpad"><button data-d="u">▲</button><div><button data-d="l">◀</button><button data-d="r">▶</button></div><button data-d="d">▼</button></div>';
  const cv=A.querySelector('canvas'),x=cv.getContext('2d'),N=20,T=20;let s=[[10,10],[9,10],[8,10]],d=[1,0],nd=[1,0],m=[15,10],pts=0,vivo=true;
  const comida=()=>{do{m=[Math.floor(Math.random()*N),Math.floor(Math.random()*N)];}while(s.some(p=>p[0]===m[0]&&p[1]===m[1]));};
  const dir=c=>{const v={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}[c];if(v&&!(v[0]===-d[0]&&v[1]===-d[1]))nd=v;};
  const k=e=>{const c={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'}[e.key];if(c){e.preventDefault();dir(c);}};addEventListener('keydown',k);
  A.querySelector('.dpad').onclick=e=>{const b=e.target.closest('[data-d]');if(b)dir(b.dataset.d);};
  const paso=()=>{if(!vivo)return;d=nd;const h=[s[0][0]+d[0],s[0][1]+d[1]];if(h[0]<0||h[1]<0||h[0]>=N||h[1]>=N||s.some(p=>p[0]===h[0]&&p[1]===h[1])){vivo=false;fin('Perdió · Puntos: '+pts+' · toque ↻ Nuevo');return;}
   s.unshift(h);if(h[0]===m[0]&&h[1]===m[1]){pts++;comida();}else s.pop();
   x.fillStyle='#0b0e16';x.fillRect(0,0,400,400);x.fillStyle='#4A9BE8';x.beginPath();x.arc(m[0]*T+10,m[1]*T+10,8,0,7);x.fill();
   s.forEach((p,i)=>{x.fillStyle=i?'#22c55e':'#86efac';x.fillRect(p[0]*T+1,p[1]*T+1,T-2,T-2);});fin('Puntos: '+pts);};
  const it=setInterval(paso,130);limpiar=()=>{clearInterval(it);removeEventListener('keydown',k);};},
 sudoku(){const g=Array(81).fill(0);const okp=(g,i,v)=>{const r=Math.floor(i/9),c=i%9;for(let k=0;k<9;k++){if(g[r*9+k]===v||g[k*9+c]===v)return false;}const br=r-r%3,bc=c-c%3;for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(g[(br+a)*9+bc+b]===v)return false;return true;};
  const llenar=i=>{if(i===81)return true;const vs=[1,2,3,4,5,6,7,8,9].sort(()=>Math.random()-.5);for(const v of vs)if(okp(g,i,v)){g[i]=v;if(llenar(i+1))return true;g[i]=0;}return false;};llenar(0);
  const sol=[...g];const p=[...g];const NIV={'Fácil':36,'Medio':46,'Difícil':54};const niv=(()=>{try{return localStorage.getItem('sp_sdkniv')||'Medio'}catch(e){return 'Medio'}})();[...Array(81).keys()].sort(()=>Math.random()-.5).slice(0,NIV[niv]||46).forEach(i=>p[i]=0);const fijo=p.map(Boolean);let sel=-1;
  const pinta=()=>{A.innerHTML=`<div class="snum">${Object.keys(NIV).map(k=>`<button data-niv="${k}" class="${k===niv?'on':''}">${k}</button>`).join('')}</div><div class="sdk">${p.map((v,i)=>`<button data-i="${i}" class="${fijo[i]?'f':''}${sel===i?' s':''}${v&&!fijo[i]&&v!==sol[i]?' mal':''}">${v||''}</button>`).join('')}</div><div class="snum">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button data-n="0">⌫</button></div>`;
   const faltan=p.filter((v,i)=>v!==sol[i]).length;fin(faltan?'Faltan '+faltan:'¡Resuelto! 🎉');};
  A.onclick=e=>{const nv=e.target.closest('[data-niv]');if(nv){try{localStorage.setItem('sp_sdkniv',nv.dataset.niv)}catch(x){}JUEGOS.sudoku();return;}const c=e.target.closest('[data-i]');if(c&&!fijo[+c.dataset.i]){sel=+c.dataset.i;pinta();return;}const n=e.target.closest('[data-n]');if(n&&sel>=0){p[sel]=+n.dataset.n;pinta();}};pinta();},
 minas(){const W=9,M=10;let mina=new Set(),ver=new Set(),band=new Set(),modo='ver',fin2=false;while(mina.size<M)mina.add(Math.floor(Math.random()*W*W));
  const vec=i=>{const r=Math.floor(i/W),c=i%W,o=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const rr=r+a,cc=c+b;if(rr>=0&&cc>=0&&rr<W&&cc<W)o.push(rr*W+cc);}return o;};
  const n=i=>vec(i).filter(v=>mina.has(v)).length;
  const abre=i=>{if(ver.has(i)||band.has(i))return;ver.add(i);if(!n(i)&&!mina.has(i))vec(i).forEach(abre);};
  const pinta=()=>{A.innerHTML=`<div class="bm">${[...Array(W*W).keys()].map(i=>{const v=ver.has(i);return `<button data-i="${i}" class="${v?'v':''}${v&&mina.has(i)?' b':''}">${v?(mina.has(i)?'💣':(n(i)||'')):(band.has(i)?'🚩':'')}</button>`;}).join('')}</div><div class="snum"><button data-m="ver" class="${modo==='ver'?'on':''}">⛏ Descubrir</button><button data-m="band" class="${modo==='band'?'on':''}">🚩 Bandera</button></div>`;};
  A.onclick=e=>{const m=e.target.closest('[data-m]');if(m){modo=m.dataset.m;pinta();return;}const c=e.target.closest('[data-i]');if(!c||fin2)return;const i=+c.dataset.i;
   if(modo==='band'){band.has(i)?band.delete(i):band.add(i);}else if(mina.has(i)){mina.forEach(x=>ver.add(x));fin2=true;fin('💥 Pisó una mina · toque ↻ Nuevo');}else{abre(i);if(ver.size===W*W-M){fin2=true;fin('¡Ganó! 🎉');}}pinta();};pinta();fin('10 minas escondidas');},
 ajedrez(){A.innerHTML='<p class="jayuda">Cargando ajedrez…</p>';
  const go=()=>{const ch=new Chess();let sel=null;const P={p:'♟',r:'♜',n:'♞',b:'♝',q:'♛',k:'♚'};const V={p:1,n:3,b:3.2,r:5,q:9,k:0};
   const ev=()=>{let s=0;ch.board().forEach(f=>f.forEach(c=>{if(c)s+=(c.color==='b'?1:-1)*V[c.type];}));return s;};
   const mm=(d,a,b,max)=>{if(d===0||ch.game_over())return ch.in_checkmate()?(max?-99:99):ev();const ms=ch.moves();let best=max?-999:999;for(const m of ms){ch.move(m);const v=mm(d-1,a,b,!max);ch.undo();if(max){best=Math.max(best,v);a=Math.max(a,v);}else{best=Math.min(best,v);b=Math.min(b,v);}if(b<=a)break;}return best;};
   const maquina=()=>{const ms=ch.moves().sort(()=>Math.random()-.5);let bm=ms[0],bv=-999;for(const m of ms){ch.move(m);const v=mm(2,-999,999,false);ch.undo();if(v>bv){bv=v;bm=m;}}ch.move(bm);pinta();};
   const pinta=()=>{const B=ch.board();let h='<div class="ajz">';for(let r=0;r<8;r++)for(let c=0;c<8;c++){const sq='abcdefgh'[c]+(8-r);const p=B[r][c];h+=`<button data-sq="${sq}" class="${(r+c)%2?'o':'cl'}${sel===sq?' s':''}">${p?`<span class="${p.color}">${P[p.type]}</span>`:''}</button>`;}A.innerHTML=h+'</div>';
    fin(ch.in_checkmate()?(ch.turn()==='w'?'Jaque mate: ganó la máquina':'¡Jaque mate! Usted ganó 🎉'):ch.in_draw()?'Tablas':ch.in_check()?'¡Jaque!':'Usted juega con blancas');};
   A.onclick=e=>{const t=e.target.closest('[data-sq]');if(!t||ch.turn()!=='w'||ch.game_over())return;const sq=t.dataset.sq;const p=ch.get(sq);
    if(sel&&ch.move({from:sel,to:sq,promotion:'q'})){sel=null;pinta();setTimeout(maquina,200);return;}sel=p&&p.color==='w'?sq:null;pinta();};pinta();};
  if(window.Chess)go();else{const s=document.createElement('script');s.src='lib/chess.js';s.onload=go;s.onerror=()=>{A.innerHTML='<p class="jayuda">No se pudo cargar el ajedrez. Revise su conexión.</p>';};document.head.appendChild(s);}},
 sopa(){const BANCO=['SALSA','CUMBIA','TANGO','RADIO','CINE','SERIE','NOTICIAS','FUTBOL','MUSICA','NOVELA','PELICULA','CANAL','PODCAST','JUEGO','PLAYA','CAFE','MONTAÑA','RIO','SOL','LUNA'];
  const N=11;const W=BANCO.sort(()=>Math.random()-.5).filter(w=>w.length<=N).slice(0,7);const g=Array(N*N).fill('');const pos={};const D=[[0,1],[1,0],[1,1],[0,-1],[-1,0],[1,-1]];
  for(const w of W){for(let t=0;t<200;t++){const[dr,dc]=D[Math.floor(Math.random()*D.length)];const r=Math.floor(Math.random()*N),c=Math.floor(Math.random()*N);const cs=[...w].map((_,k)=>[r+dr*k,c+dc*k]);if(cs.every(([a,b],k)=>a>=0&&b>=0&&a<N&&b<N&&(!g[a*N+b]||g[a*N+b]===w[k]))){cs.forEach(([a,b],k)=>g[a*N+b]=w[k]);pos[w]=cs.map(([a,b])=>a*N+b);break;}}}
  const L='ABCDEFGHIJLMNOPRSTUV';for(let i=0;i<g.length;i++)if(!g[i])g[i]=L[Math.floor(Math.random()*L.length)];
  const hall=new Set(),marc=new Set();let ini=-1;const PW=Object.keys(pos);
  const pinta=()=>{A.innerHTML=`<div class="sopa" style="grid-template-columns:repeat(${N},1fr)">${g.map((ch,i)=>`<button data-i="${i}" class="${marc.has(i)?'h':''}${ini===i?' s':''}">${ch}</button>`).join('')}</div><div class="spal">${PW.map(w=>`<span class="${hall.has(w)?'h':''}">${w}</span>`).join('')}</div>`;fin(hall.size===PW.length?'¡Las encontró todas! 🎉':'Toque la primera y la última letra');};
  A.onclick=e=>{const t=e.target.closest('[data-i]');if(!t)return;const i=+t.dataset.i;if(ini<0){ini=i;pinta();return;}
   for(const w of PW){const p=pos[w];if((p[0]===ini&&p[p.length-1]===i)||(p[0]===i&&p[p.length-1]===ini)){hall.add(w);p.forEach(x=>marc.add(x));}}ini=-1;pinta();};pinta();},
 ahorcado(){const P=['MARIPOSA','TELEVISION','GUITARRA','MONTAÑA','BIBLIOTECA','CHOCOLATE','ELEFANTE','COMPUTADOR','AVENTURA','ESTRELLA','FAMILIA','CORAZON','PLANETA','DINOSAURIO','HOSPITAL','PARAGUAS','CARIBE','CAFETERA','TORTUGA','CIUDAD','MUSICA','PELICULA','ESCUELA','BICICLETA','VENTANA','JARDIN','CANGURO','HELICOPTERO','PIRAMIDE','ARCOIRIS','ESMERALDA','VOLCAN','OCEANO','CAMPEON','NOVELA'];
  const w=P[Math.floor(Math.random()*P.length)];let us=new Set(),mal=0,finJ=false;const M=['','😐','😟','😧','😨','😰','💀'];
  const pinta=()=>{const vis=[...w].map(c=>us.has(c)?c:'_').join(' ');const gano=[...w].every(c=>us.has(c));if(gano||mal>=6)finJ=true;
   A.innerHTML=`<div class="ahm">${M[mal]||'🙂'}</div><div class="ahp">${finJ&&!gano?w.split('').join(' '):vis}</div><div class="snum">${'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('').map(c=>`<button data-c="${c}" ${us.has(c)||finJ?'disabled':''} class="${us.has(c)?(w.includes(c)?'ok':'no'):''}">${c}</button>`).join('')}</div>`;
   fin(gano?'¡Ganó! 🎉':mal>=6?'Perdió · la palabra era '+w:'Errores: '+mal+' de 6');};
  A.onclick=e=>{const b=e.target.closest('[data-c]');if(!b||finJ)return;const c=b.dataset.c;us.add(c);if(!w.includes(c))mal++;pinta();};pinta();},
 cuatro(){const F=6,Cn=7;let t=Array.from({length:F},()=>Array(Cn).fill(0)),finJ=false;
  const cae=(b,c)=>{for(let r=F-1;r>=0;r--)if(!b[r][c])return r;return -1;};
  const gana=(b,p)=>{const D=[[0,1],[1,0],[1,1],[1,-1]];for(let r=0;r<F;r++)for(let c=0;c<Cn;c++)if(b[r][c]===p)for(const[dr,dc]of D){let k=1;while(k<4&&b[r+dr*k]&&b[r+dr*k][c+dc*k]===p)k++;if(k===4)return true;}return false;};
  const maq=()=>{const ok=[...Array(Cn).keys()].filter(c=>cae(t,c)>=0);for(const p of[2,1])for(const c of ok){const r=cae(t,c);t[r][c]=p;const g=gana(t,p);t[r][c]=0;if(g)return c;}
   const seg=ok.filter(c=>{const r=cae(t,c);t[r][c]=2;const r2=cae(t,c);let malo=false;if(r2>=0){t[r2][c]=1;malo=gana(t,1);t[r2][c]=0;}t[r][c]=0;return !malo;});const L=seg.length?seg:ok;return L.sort((a,b)=>Math.abs(3-a)-Math.abs(3-b)+Math.random()-.5)[0];};
  const pinta=()=>{A.innerHTML=`<div class="c4">${t.map(f=>f.map((v,c)=>`<button data-c="${c}"><i class="p${v}"></i></button>`).join('')).join('')}</div>`;};
  A.onclick=e=>{const b=e.target.closest('[data-c]');if(!b||finJ)return;const c=+b.dataset.c,r=cae(t,c);if(r<0)return;t[r][c]=1;pinta();
   if(gana(t,1)){finJ=true;fin('¡Usted ganó! 🎉');return;}if(t[0].every(Boolean)){finJ=true;fin('Empate');return;}
   setTimeout(()=>{const m=maq();const r2=cae(t,m);t[r2][m]=2;pinta();if(gana(t,2)){finJ=true;fin('Ganó la máquina');}else if(t[0].every(Boolean)){finJ=true;fin('Empate');}},350);};
  pinta();fin('Usted juega con 🔴 · toque una columna');},
 ladrillos(){A.innerHTML='<canvas width="400" height="480" class="cv"></canvas><p class="jayuda">Mueva el dedo o el mouse sobre el juego (o use ◀ ▶)</p>';
  const cv=A.querySelector('canvas'),x=cv.getContext('2d');let px=160,bx=200,by=380,vx=3,vy=-4,vidas=3,pts=0,vivo=true;const W=8,H=5;let L=[];
  for(let r=0;r<H;r++)for(let c=0;c<W;c++)L.push({x:8+c*48,y:40+r*22,v:1,col:['#4A9BE8','#f59e0b','#22c55e','#3b82f6','#a855f7'][r]});
  const mover=e=>{const rc=cv.getBoundingClientRect();const cx=(e.touches?e.touches[0].clientX:e.clientX)-rc.left;px=Math.max(0,Math.min(320,cx*400/rc.width-40));};
  cv.addEventListener('mousemove',mover);cv.addEventListener('touchmove',e=>{e.preventDefault();mover(e);},{passive:false});
  const k=e=>{if(e.key==='ArrowLeft')px=Math.max(0,px-30);if(e.key==='ArrowRight')px=Math.min(320,px+30);};addEventListener('keydown',k);
  const paso=()=>{if(!vivo)return;bx+=vx;by+=vy;if(bx<6||bx>394)vx=-vx;if(by<6)vy=-vy;
   if(by>440&&by<452&&bx>px&&bx<px+80){vy=-Math.abs(vy);vx=(bx-(px+40))/8;}
   if(by>480){vidas--;if(vidas<=0){vivo=false;fin('Fin del juego · Puntos: '+pts);}else{bx=200;by=380;vx=3;vy=-4;}}
   for(const b of L)if(b.v&&bx>b.x&&bx<b.x+44&&by>b.y&&by<b.y+18){b.v=0;vy=-vy;pts+=10;break;}
   if(L.every(b=>!b.v)){vivo=false;fin('¡Ganó! 🎉 Puntos: '+pts);}
   x.fillStyle='#0b0e16';x.fillRect(0,0,400,480);L.forEach(b=>{if(b.v){x.fillStyle=b.col;x.fillRect(b.x,b.y,44,18);}});x.fillStyle='#e5e7eb';x.fillRect(px,444,80,10);x.fillStyle='#fff';x.beginPath();x.arc(bx,by,6,0,7);x.fill();
   if(vivo)fin('Puntos: '+pts+' · Vidas: '+'❤️'.repeat(vidas));};
  const iv=setInterval(paso,16);limpiar=()=>{clearInterval(iv);removeEventListener('keydown',k);};},
 bloques(){A.innerHTML='<canvas width="240" height="480" class="cv" style="width:min(60vw,240px)"></canvas><div class="dpad"><button data-d="r">⟳</button><div><button data-d="l">◀</button><button data-d="d">▼</button><button data-d="R">▶</button></div></div>';
  const cv=A.querySelector('canvas'),x=cv.getContext('2d'),C=10,F=20,T=24;let g=Array.from({length:F},()=>Array(C).fill(0)),pts=0,vivo=true;
  const PZ=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]]],COL=['','#22d3ee','#facc15','#a855f7','#3b82f6','#f97316','#ef4444','#22c55e'];
  let p,pc,pr,pk;const nueva=()=>{pk=1+Math.floor(Math.random()*7);p=PZ[pk-1].map(r=>[...r]);pr=0;pc=3;if(choca(p,pr,pc)){vivo=false;fin('Fin del juego · Puntos: '+pts);}};
  const choca=(m,r,c)=>m.some((f,i)=>f.some((v,j)=>v&&(r+i>=F||c+j<0||c+j>=C||(r+i>=0&&g[r+i][c+j]))));
  const fija=()=>{p.forEach((f,i)=>f.forEach((v,j)=>{if(v&&pr+i>=0)g[pr+i][pc+j]=pk;}));let n=0;g=g.filter(f=>{if(f.every(Boolean)){n++;return false;}return true;});while(g.length<F)g.unshift(Array(C).fill(0));pts+=[0,100,300,500,800][n];nueva();};
  const rota=()=>{const m=p[0].map((_,j)=>p.map(f=>f[j]).reverse());if(!choca(m,pr,pc))p=m;};
  const acc=d=>{if(!vivo)return;if(d==='l'&&!choca(p,pr,pc-1))pc--;if(d==='R'&&!choca(p,pr,pc+1))pc++;if(d==='r')rota();if(d==='d'){if(!choca(p,pr+1,pc))pr++;else fija();}dib();};
  const dib=()=>{x.fillStyle='#0b0e16';x.fillRect(0,0,240,480);g.forEach((f,i)=>f.forEach((v,j)=>{if(v){x.fillStyle=COL[v];x.fillRect(j*T+1,i*T+1,T-2,T-2);}}));if(vivo)p.forEach((f,i)=>f.forEach((v,j)=>{if(v){x.fillStyle=COL[pk];x.fillRect((pc+j)*T+1,(pr+i)*T+1,T-2,T-2);}}));if(vivo)fin('Puntos: '+pts);};
  const k=e=>{const m={ArrowLeft:'l',ArrowRight:'R',ArrowUp:'r',ArrowDown:'d'}[e.key];if(m){e.preventDefault();acc(m);}};addEventListener('keydown',k);
  A.querySelector('.dpad').onclick=e=>{const b=e.target.closest('[data-d]');if(b)acc(b.dataset.d);};
  nueva();dib();const iv=setInterval(()=>{if(!vivo)return;if(!choca(p,pr+1,pc))pr++;else fija();dib();},500);limpiar=()=>{clearInterval(iv);removeEventListener('keydown',k);};},
 simon(){const Cs=['#ef4444','#22c55e','#3b82f6','#facc15'];let sec=[],pos=0,turno=false,tm=[];
  A.innerHTML=`<div class="sim">${Cs.map((c,i)=>`<button data-s="${i}" style="background:${c}"></button>`).join('')}</div>`;const B=[...A.querySelectorAll('[data-s]')];
  const tono=i=>{try{const ac=window._sac||(window._sac=new AudioContext());const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=[330,392,494,587][i];g.gain.value=.15;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.25);}catch(e){}};
  const luz=i=>{B[i].classList.add('on');tono(i);tm.push(setTimeout(()=>B[i].classList.remove('on'),350));};
  const ronda=()=>{turno=false;sec.push(Math.floor(Math.random()*4));pos=0;fin('Ronda '+sec.length+' · observe');sec.forEach((v,k)=>tm.push(setTimeout(()=>luz(v),600+k*600)));tm.push(setTimeout(()=>{turno=true;fin('Ronda '+sec.length+' · su turno');},600+sec.length*600));};
  A.onclick=e=>{const b=e.target.closest('[data-s]');if(!b||!turno)return;const i=+b.dataset.s;luz(i);if(i!==sec[pos]){turno=false;fin('Perdió en la ronda '+sec.length+' · toque ↻ Nuevo');return;}pos++;if(pos===sec.length)tm.push(setTimeout(ronda,700));};
  ronda();limpiar=()=>tm.forEach(clearTimeout);},
 calculo(){let pts=0,t=60,q=null,vivo=true;const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const gen=()=>{const op=['+','−','×'][R(0,pts<5?1:2)];let a,b,r;if(op==='+'){a=R(2,20+pts*3);b=R(2,20+pts*3);r=a+b;}else if(op==='−'){a=R(5,30+pts*3);b=R(1,a);r=a-b;}else{a=R(2,9+Math.floor(pts/3));b=R(2,9);r=a*b;}
   const op4=new Set([r]);while(op4.size<4){const d=r+R(-10,10);if(d>=0&&d!==r)op4.add(d);}q={txt:`${a} ${op} ${b}`,r,ops:[...op4].sort(()=>Math.random()-.5)};};
  const pinta=()=>{A.innerHTML=`<div class="mq">${q.txt} = ?</div><div class="mops">${q.ops.map(o=>`<button data-o="${o}">${o}</button>`).join('')}</div>`;fin(`⏱ ${t} s · Puntos: ${pts}`);};
  A.onclick=e=>{const b=e.target.closest('[data-o]');if(!b||!vivo)return;if(+b.dataset.o===q.r){pts++;b.classList.add('ok');}else{b.classList.add('no');t=Math.max(0,t-3);}setTimeout(()=>{gen();pinta();},250);};
  const it=setInterval(()=>{if(!vivo)return;t--;if(t<=0){vivo=false;A.innerHTML=`<div class="mq">⏱ ¡Tiempo!</div><p class="jayuda">Hizo ${pts} puntos. Toque ↻ Nuevo para intentar otra vez.</p>`;fin('Puntos: '+pts);}else fin(`⏱ ${t} s · Puntos: ${pts}`);},1000);
  limpiar=()=>clearInterval(it);gen();pinta();},
 tablas(){let tb=0,n=0,bien=0,qs=[];
  const elegir=()=>{A.innerHTML=`<p class="jayuda">¿Qué tabla quiere practicar?</p><div class="mops tb">${[...Array(12).keys()].map(i=>`<button data-t="${i+1}">${i+1}</button>`).join('')}<button data-t="0">Todas</button></div>`;fin('Escoja una tabla');};
  const preg=()=>{if(n>=10){A.innerHTML=`<div class="mq">${bien} de 10 ✔</div><p class="jayuda">${bien>=9?'¡Excelente! 🌟':bien>=6?'¡Muy bien! Siga practicando.':'Siga practicando, ¡usted puede!'}</p><div class="mops"><button data-otra="1">Otra tabla</button></div>`;fin('Terminó');return;}
   const a=tb||1+Math.floor(Math.random()*12),b=1+Math.floor(Math.random()*12),r=a*b;const o=new Set([r]);while(o.size<4){const d=r+(Math.floor(Math.random()*5)+1)*(Math.random()<.5?-1:1)*(Math.random()<.5?1:a);if(d>0&&d!==r)o.add(d);}
   qs=[a,b,r];A.innerHTML=`<div class="mq">${a} × ${b} = ?</div><div class="mops">${[...o].sort(()=>Math.random()-.5).map(x=>`<button data-o="${x}">${x}</button>`).join('')}</div>`;fin(`Pregunta ${n+1} de 10 · Bien: ${bien}`);};
  A.onclick=e=>{const t=e.target.closest('[data-t]');if(t){tb=+t.dataset.t;n=0;bien=0;preg();return;}if(e.target.closest('[data-otra]')){elegir();return;}
   const b=e.target.closest('[data-o]');if(!b||b.disabled)return;A.querySelectorAll('[data-o]').forEach(x=>x.disabled=true);
   if(+b.dataset.o===qs[2]){bien++;b.classList.add('ok');}else{b.classList.add('no');[...A.querySelectorAll('[data-o]')].find(x=>+x.dataset.o===qs[2]).classList.add('ok');}n++;setTimeout(preg,700);};elegir();},
 cruci(){const sol=[1,2,3,4,5,6,7,8,9].sort(()=>Math.random()-.5);const fila=r=>sol[r*3]+sol[r*3+1]+sol[r*3+2],col=c=>sol[c]+sol[c+3]+sol[c+6];
  const pista=Math.floor(Math.random()*9);const v=Array(9).fill(0);v[pista]=sol[pista];let sel=-1;
  const ok=()=>v.every(Boolean)&&new Set(v).size===9&&[0,1,2].every(r=>v[r*3]+v[r*3+1]+v[r*3+2]===fila(r))&&[0,1,2].every(c=>v[c]+v[c+3]+v[c+6]===col(c));
  const sumF=r=>v[r*3]+v[r*3+1]+v[r*3+2],sumC=c=>v[c]+v[c+3]+v[c+6];
  const pinta=()=>{let h='<div class="cx">';for(let r=0;r<3;r++){for(let c=0;c<3;c++){const i=r*3+c;h+=`<button data-i="${i}" class="${i===pista?'f':''}${sel===i?' s':''}">${v[i]||''}</button>`;}const sf=sumF(r);h+=`<div class="sm ${v.slice(r*3,r*3+3).every(Boolean)?(sf===fila(r)?'bien':'malo'):''}">= ${fila(r)}</div>`;}
   for(let c=0;c<3;c++){const sc=sumC(c);h+=`<div class="sm ${[v[c],v[c+3],v[c+6]].every(Boolean)?(sc===col(c)?'bien':'malo'):''}">${col(c)}</div>`;}h+='</div>';
   A.innerHTML=h+`<p class="jayuda">Use los números del 1 al 9, cada uno una sola vez. Las filas y columnas deben sumar lo indicado.</p><div class="snum">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}" class="${v.includes(n)?'no':''}">${n}</button>`).join('')}<button data-n="0">⌫</button></div>`;
   fin(ok()?'¡Resuelto! 🎉':'Toque una casilla y luego un número');};
  A.onclick=e=>{const c=e.target.closest('[data-i]');if(c&&+c.dataset.i!==pista){sel=+c.dataset.i;pinta();return;}const n=e.target.closest('[data-n]');if(n&&sel>=0){const x=+n.dataset.n;if(x){const j=v.indexOf(x);if(j>=0&&j!==pista)v[j]=0;}if(!(x&&v.includes(x)))v[sel]=x;pinta();}};pinta();},
 secuencias(){let n=0,pts=0,q;const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const gen=()=>{const t=R(0,pts<3?1:4);let a=[],r;
   if(t===0){const s=R(1,20),d=R(2,9);a=[0,1,2,3,4].map(k=>s+d*k);r=s+d*5;}
   else if(t===1){const s=R(40,90),d=R(2,8);a=[0,1,2,3,4].map(k=>s-d*k);r=s-d*5;}
   else if(t===2){const s=R(1,4),m=R(2,3);a=[0,1,2,3,4].map(k=>s*m**k);r=s*m**5;}
   else if(t===3){const x=R(1,5),y=R(1,5);a=[x,y];for(let k=2;k<5;k++)a.push(a[k-1]+a[k-2]);r=a[3]+a[4];}
   else{const s=R(1,4);a=[0,1,2,3,4].map(k=>(s+k)**2);r=(s+5)**2;}
   const o=new Set([r]);while(o.size<4){const d=r+R(-12,12);if(d>0&&d!==r)o.add(d);}q={a,r,o:[...o].sort(()=>Math.random()-.5)};};
  const pinta=()=>{if(n>=10){A.innerHTML=`<div class="mq">${pts} de 10 ✔</div><p class="jayuda">${pts>=8?'¡Mente matemática! 🧠':'¡Bien! Toque ↻ Nuevo para jugar otra vez.'}</p>`;fin('Terminó');return;}
   A.innerHTML=`<div class="mq sq">${q.a.join(', ')}, <b>?</b></div><div class="mops">${q.o.map(x=>`<button data-o="${x}">${x}</button>`).join('')}</div>`;fin(`Pregunta ${n+1} de 10 · Puntos: ${pts}`);};
  A.onclick=e=>{const b=e.target.closest('[data-o]');if(!b||b.disabled)return;A.querySelectorAll('[data-o]').forEach(x=>x.disabled=true);if(+b.dataset.o===q.r){pts++;b.classList.add('ok');}else{b.classList.add('no');[...A.querySelectorAll('[data-o]')].find(x=>+x.dataset.o===q.r).classList.add('ok');}n++;setTimeout(()=>{gen();pinta();},800);};gen();pinta();},
 adivina(){const sec=1+Math.floor(Math.random()*100);let int=0,txt='Escriba un número del 1 al 100',hist=[],gano=false;
  const pinta=()=>{A.innerHTML=`<div class="mq">🔢 ${txt}</div><div class="adv"><input type="number" min="1" max="100" inputmode="numeric" placeholder="?"><button class="abtn">Probar</button></div><p class="jayuda">${hist.join(' · ')}</p>`;fin(`Intentos: ${int}`);const i=A.querySelector('input');if(!gano)i.focus();i.onkeydown=e=>{if(e.key==='Enter')prob();};A.querySelector('.abtn').onclick=prob;};
  const prob=()=>{if(gano)return;const x=+A.querySelector('input').value;if(!x||x<1||x>100)return;int++;if(x===sec){gano=true;txt=`¡Correcto! Era ${sec} 🎉`;}else{txt=x<sec?`Más alto que ${x} ⬆`:`Más bajo que ${x} ⬇`;hist.push(x+(x<sec?'⬆':'⬇'));}pinta();if(gano)fin(`¡Lo logró en ${int} intentos!`);};pinta();},
 magico(){const sol0=[2,7,6,9,5,1,4,3,8];const rot=g=>[g[6],g[3],g[0],g[7],g[4],g[1],g[8],g[5],g[2]],esp=g=>[g[2],g[1],g[0],g[5],g[4],g[3],g[8],g[7],g[6]];
  let sol=sol0;for(let k=Math.floor(Math.random()*4);k>0;k--)sol=rot(sol);if(Math.random()<.5)sol=esp(sol);
  const fijos=[4,[0,2,6,8][Math.floor(Math.random()*4)]];const v=sol.map((x,i)=>fijos.includes(i)?x:0);let sel=-1;
  const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];const ok=()=>v.every(Boolean)&&new Set(v).size===9&&L.every(l=>l.reduce((a,i)=>a+v[i],0)===15);
  const pinta=()=>{A.innerHTML=`<div class="mg">${v.map((x,i)=>`<button data-i="${i}" class="${fijos.includes(i)?'f':''}${sel===i?' s':''}">${x||''}</button>`).join('')}</div><p class="jayuda">Use del 1 al 9 una vez. Cada fila, columna y diagonal debe sumar <b>15</b>.</p><div class="snum">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}" class="${v.includes(n)?'no':''}">${n}</button>`).join('')}<button data-n="0">⌫</button></div>`;
   fin(ok()?'¡Cuadro mágico resuelto! 🎉':'Todas las líneas deben sumar 15');};
  A.onclick=e=>{const c=e.target.closest('[data-i]');if(c&&!fijos.includes(+c.dataset.i)){sel=+c.dataset.i;pinta();return;}const n=e.target.closest('[data-n]');if(n&&sel>=0){const x=+n.dataset.n;if(x){const j=v.indexOf(x);if(j>=0&&!fijos.includes(j))v[j]=0;}if(!(x&&v.includes(x)))v[sel]=x;pinta();}};pinta();},
 palabra(){const P=['ARBOL','CIELO','PERRO','GATOS','PLAYA','LIBRO','MUNDO','FUEGO','NUBES','PIANO','RELOJ','SILLA','MANGO','LIMON','TIGRE','ZORRO','RATON','CABRA','BURRO','POLLO','QUESO','LECHE','HUEVO','PASTA','SALSA','CARNE','FRUTA','PERLA','PLATA','METAL','PAPEL','LAPIZ','CARTA','RADIO','DISCO','JUEGO','BAILE','CANTO','VERDE','NEGRO','BLUSA','FALDA','BOTAS','CAMPO','MONTE','VALLE','LLAVE','PATIO','HOTEL','BANCO','NOCHE','TARDE','LUNES','MARZO','ABRIL','JULIO','FELIZ','AMIGO','NOVIA','PADRE','MADRE','PRIMO','NIETO','SUELO','TECHO','COCHE','BARCO','AVION','RUEDA','MOTOR','PLUMA','HOJAS','ROSAS','PALMA','COCOS','BRISA','TRUCO','SUEÑO','NIÑOS','AÑEJO','DULCE','SALUD','LETRA','VERSO','DRAMA','PODER','RISAS','PUNTO','CALLE','ARENA','TORRE','SELVA','HOGAR','MANOS','DEDOS','BRAZO','LUNAR'].filter(w=>w.length===5);
  const sec=P[Math.floor(Math.random()*P.length)];const N=s=>s.normalize('NFD').replace(/[̀-̂̄-ͯ]/g,'').toUpperCase();
  let filas=[],act='',fin2=false,est={};const T=['QWERTYUIOP','ASDFGHJKLÑ','⏎ZXCVBNM⌫'];
  const evalua=g=>{const r=Array(5).fill('x'),q=sec.split('');g.split('').forEach((c,i)=>{if(c===q[i]){r[i]='v';q[i]=null;}});g.split('').forEach((c,i)=>{if(r[i]==='x'){const j=q.indexOf(c);if(j>=0){r[i]='a';q[j]=null;}}});return r;};
  const pinta=()=>{let h='<div class="wd">';for(let f=0;f<6;f++){const fl=filas[f];const w=fl?fl.g:(f===filas.length?act:'');for(let i=0;i<5;i++)h+=`<span class="${fl?fl.r[i]:(w[i]?'e':'')}">${w[i]||''}</span>`;}h+='</div><div class="wk">';
   T.forEach(r=>{h+='<div>';[...r].forEach(c=>{h+=`<button data-k="${c}" class="${est[c]||''}${c==='⏎'||c==='⌫'?' w2':''}">${c}</button>`;});h+='</div>';});A.innerHTML=h+'</div>';};
  const tecla=k=>{if(fin2)return;if(k==='⌫'){act=act.slice(0,-1);}else if(k==='⏎'){if(act.length<5){fin('Faltan letras');return;}const r=evalua(act);filas.push({g:act,r});act.split('').forEach((c,i)=>{const v=r[i];if(v==='v'||(v==='a'&&est[c]!=='v')||(!est[c]))est[c]=v==='x'&&est[c]?est[c]:v;});
    if(filas[filas.length-1].g===sec){fin2=true;fin(`¡Adivinó en ${filas.length} intentos! 🎉`);}else if(filas.length===6){fin2=true;fin('La palabra era: '+sec);}else fin(`Intento ${filas.length+1} de 6`);act='';}
   else if(act.length<5&&/^[A-ZÑ]$/.test(k))act+=k;pinta();};
  A.onclick=e=>{const b=e.target.closest('[data-k]');if(b)tecla(b.dataset.k);};
  window._wdk&&document.removeEventListener('keydown',window._wdk);window._wdk=e=>{if(!document.getElementById('juegoV')?.classList.contains('on')||!A.querySelector('.wd'))return;const k=e.key==='Enter'?'⏎':e.key==='Backspace'?'⌫':N(e.key);if(k.length===1||k==='⏎'||k==='⌫')tecla(k);};document.addEventListener('keydown',window._wdk);
  fin('Adivine la palabra de 5 letras · 6 intentos');pinta();},
 acertijos(){const Q=[['Blanca por dentro, verde por fuera; si quiere que se lo diga, espere.','La pera',['La pera','El limón','La sandía','El coco']],
  ['Tiene dientes y no come, tiene cabeza y no es hombre.','El ajo',['El ajo','El peine','La cebolla','El serrucho']],
  ['Vuela sin alas, silba sin boca, pega sin manos y no se toca.','El viento',['El viento','El pájaro','La nube','El avión']],
  ['Cuanto más grande es, menos se ve.','La oscuridad',['La oscuridad','La niebla','El humo','El mar']],
  ['Tengo agujas y no sé coser, tengo números y no sé leer.','El reloj',['El reloj','El calendario','El erizo','La brújula']],
  ['Oro parece, plata no es; el que no lo adivine bien tonto es.','El plátano',['El plátano','El limón','La piña','El mango']],
  ['Lana sube, lana baja.','La navaja',['La navaja','La oveja','El ascensor','La escalera']],
  ['Si me nombras, desaparezco.','El silencio',['El silencio','El secreto','La sombra','El eco']],
  ['Tiene ojos y no ve, tiene agua y no la bebe.','El coco',['El coco','La papa','La aguja','El pozo']],
  ['Mientras más le quitas, más grande se hace.','El hueco',['El hueco','La deuda','El pan','La montaña']],
  ['Se rompe sin tocarla.','La promesa',['La promesa','La burbuja','El vidrio','El huevo']],
  ['Sube llena y baja vacía; si no se apura, la sopa se enfría.','La cuchara',['La cuchara','La olla','El ascensor','La taza']],
  ['Tiene hojas y no es árbol, tiene lomo y no es caballo.','El libro',['El libro','El cuaderno','La palmera','La lechuga']],
  ['Me llegan las cartas y no sé leer; las llevo en el pecho y no sé quién es.','El buzón',['El buzón','El cartero','El sobre','La mesa']],
  ['Va por el agua sin mojarse, te sigue y no se cansa.','La sombra',['La sombra','El pato','El barco','El reflejo']],
  ['En alto vive, en alto mora, en alto teje la tejedora.','La araña',['La araña','La abeja','El pájaro','La nube']],
  ['Una caja pequeña, blanca como la cal; todos la saben abrir, nadie la sabe cerrar.','El huevo',['El huevo','La nuez','El regalo','El coco']],
  ['Cien amigos tengo en una tabla de piedra; si no los toco, no hacen nada.','El teclado',['El teclado','El piano','La calculadora','El ajedrez']],
  ['Tengo cabeza redonda, sin nariz, ojos ni frente, y mi cuerpo se compone tan solo de blancos dientes.','El ajo',['El ajo','La calavera','El maíz','La cebolla']],
  ['Siempre llega pero nunca está aquí.','El mañana',['El mañana','El tren','El cartero','La noche']]];
  const orden=[...Q].sort(()=>Math.random()-.5).slice(0,10);let n=0,pts=0;
  const pinta=()=>{if(n>=10){A.innerHTML=`<div class="mq">${pts} de 10 ✔</div><p class="jayuda">${pts>=8?'¡Muy ingenioso! 🧠':'Toque ↻ Nuevo para jugar otra vez.'}</p>`;fin('Terminó');return;}
   const q=orden[n],ops=[...q[2]].sort(()=>Math.random()-.5);A.innerHTML=`<div class="acq">🤔 ${esc(q[0])}</div><div class="mops">${ops.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;fin(`Acertijo ${n+1} de 10 · Puntos: ${pts}`);};
  A.onclick=e=>{const b=e.target.closest('[data-o]');if(!b||b.disabled)return;const r=orden[n][1];A.querySelectorAll('[data-o]').forEach(x=>x.disabled=true);if(b.dataset.o===r){pts++;b.classList.add('ok');}else{b.classList.add('no');[...A.querySelectorAll('[data-o]')].find(x=>x.dataset.o===r).classList.add('ok');}n++;setTimeout(pinta,1300);};pinta();},
 puzzle(){let t=[...Array(15).keys()].map(i=>i+1).concat(0),mov=0;const vec=i=>[i-4,i+4,i%4?i-1:-1,i%4<3?i+1:-1].filter(k=>k>=0&&k<16);
  for(let k=0;k<300;k++){const z=t.indexOf(0);const v=vec(z);const o=v[Math.floor(Math.random()*v.length)];[t[z],t[o]]=[t[o],t[z]];}
  const pinta=()=>{A.innerHTML=`<div class="p15">${t.map((v,i)=>`<button data-i="${i}" class="${v?'':'z'}">${v||''}</button>`).join('')}</div>`;const ok=t.slice(0,15).every((v,i)=>v===i+1);fin(ok?'¡Lo logró en '+mov+' movimientos! 🎉':'Movimientos: '+mov+' · ordene del 1 al 15');};
  A.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i,z=t.indexOf(0);if(!vec(z).includes(i))return;[t[z],t[i]]=[t[i],t[z]];mov++;pinta();};pinta();}
};
const st=document.createElement('style');st.textContent=`#juegoV{position:fixed;inset:0;z-index:95;background:radial-gradient(circle at 50% 0,#1b2140,#07080b 70%);display:none;flex-direction:column;align-items:center;overflow:auto}#juegoV.on{display:flex}
#juegoV .img.jlimpio{background:linear-gradient(135deg,#232733,#161922);padding:0}.img.jlimpio .jem{font-size:clamp(40px,4vw,60px)}.jcab{width:100%;display:flex;align-items:center;gap:12px;padding:12px 18px;background:rgba(0,0,0,.35)}#juegoV .jcab b{font:800 22px 'Barlow Condensed';color:#fff}#juegoV .jinfo{flex:1;color:#ffd166;font-weight:700;font-size:14px}
#juegoV .jcab button{background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer}#juegoV .jarea{padding:18px;display:flex;flex-direction:column;align-items:center;gap:14px;width:100%;max-width:560px}
.tq,.mem{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:min(90vw,360px)}.mem{grid-template-columns:repeat(4,1fr)}.tq button,.mem button{aspect-ratio:1;border:0;border-radius:14px;background:#1c2235;color:#fff;font-size:44px;cursor:pointer;box-shadow:inset 0 0 0 2px rgba(255,255,255,.08)}.tq .X{color:#4A9BE8}.tq .O{color:#38bdf8}.mem button{font-size:34px}.mem .v{background:#2b3553}
.g48{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;background:#2a2f45;padding:8px;border-radius:12px;width:min(90vw,380px)}.g48 .c{aspect-ratio:1;border-radius:8px;background:#3a4060;display:flex;align-items:center;justify-content:center;font:800 28px 'Barlow Condensed';color:#fff}
.g48 .v2{background:#64748b}.g48 .v4{background:#0ea5e9}.g48 .v8{background:#22c55e}.g48 .v16{background:#eab308}.g48 .v32{background:#f97316}.g48 .v64{background:#ef4444}.g48 .v128,.g48 .v256{background:#a855f7}.g48 .v512,.g48 .v1024{background:#ec4899}.g48 .v2048{background:#ffd166;color:#111}
.cv{width:min(90vw,400px);border-radius:12px;border:2px solid #1f2a44}.dpad{display:flex;flex-direction:column;align-items:center;gap:6px}.dpad div{display:flex;gap:46px}.dpad button{width:56px;height:46px;border:0;border-radius:12px;background:#1c2235;color:#fff;font-size:20px}
.mq{font:800 clamp(34px,9vw,60px) 'Barlow Condensed';color:#fff;text-align:center;margin:10px 0 18px}.mq.sq{font-size:clamp(26px,7vw,44px)}.mq b{color:#ffd166}
.trvbar{width:min(92vw,520px);height:8px;border-radius:6px;background:#2a2d36;overflow:hidden;margin:4px auto 10px}.trvbar i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#facc15,#1866B0);transition:width 1s linear}.trvm{grid-template-columns:1fr!important}.trv{display:flex;flex-direction:column;align-items:center}.mops{display:grid;grid-template-columns:repeat(2,minmax(120px,1fr));gap:12px;width:min(92vw,420px)}.mops.tb{grid-template-columns:repeat(4,1fr)}.mops button{height:64px;border:0;border-radius:14px;background:#1c2235;color:#fff;font:800 26px 'Barlow Condensed';cursor:pointer}.mops button:hover{background:#2b3350}.mops button.ok{background:#16a34a}.mops button.no{background:#991b1b}
.cx{display:grid;grid-template-columns:repeat(3,72px) 64px;gap:6px;align-items:center;margin-bottom:10px}.cx button,.mg button{height:72px;border:2px solid #3b4670;border-radius:10px;background:#1d2640;color:#7dd3fc;font:800 30px 'Public Sans';cursor:pointer}.cx .f,.mg .f{color:#fff;background:#232b45}.cx .s,.mg .s{outline:3px solid #4A9BE8}
.cx .sm{color:#ffd166;font:800 22px 'Barlow Condensed';text-align:center}.cx .sm.bien{color:#4ade80}.cx .sm.malo{color:#f87171}
.mg{display:grid;grid-template-columns:repeat(3,78px);gap:6px;margin-bottom:10px}.mg button{height:78px}
.adv{display:flex;gap:10px;justify-content:center}.adv input{width:120px;height:56px;border-radius:12px;border:2px solid #334;background:#0f1320;color:#fff;font:800 28px 'Public Sans';text-align:center}.adv .abtn{width:auto}
.sdk{display:grid;grid-template-columns:repeat(9,1fr);width:min(94vw,450px);background:#556;gap:1px;border:2px solid #889}.sdk button{aspect-ratio:1;border:0;background:#141a2b;color:#7dd3fc;font:700 20px 'Public Sans';cursor:pointer}.sdk .f{color:#fff}.sdk .s{background:#2b3a66}.sdk .mal{color:#4A9BE8}.sdk button:nth-child(9n+3),.sdk button:nth-child(9n+6){margin-right:2px}
.snum{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.snum button{min-width:40px;height:42px;border:0;border-radius:10px;background:#1c2235;color:#fff;font-weight:800;font-size:17px;padding:0 10px;cursor:pointer}.snum .on{background:#4A9BE8}
.bm{display:grid;grid-template-columns:repeat(9,1fr);gap:3px;width:min(92vw,420px)}.bm button{aspect-ratio:1;border:0;border-radius:6px;background:#2b3553;color:#fff;font-weight:800;font-size:17px}.bm .v{background:#0f1422;color:#7dd3fc}.bm .b{background:#7f1d1d}
.ajz{display:grid;grid-template-columns:repeat(8,1fr);width:min(94vw,480px);border:3px solid #4b3a1e;border-radius:6px;overflow:hidden}.ajz button{aspect-ratio:1;border:0;font-size:clamp(26px,7vw,44px);line-height:1;cursor:pointer;padding:0}.ajz .cl{background:#f0d9b5}.ajz .o{background:#b58863}.ajz .s{box-shadow:inset 0 0 0 4px #22c55e}.ajz .w{color:#fff;text-shadow:0 0 2px #000,0 0 2px #000}.ajz .b{color:#111}
.sopa{display:grid;gap:3px;width:min(94vw,460px)}.sopa button{aspect-ratio:1;border:0;border-radius:6px;background:#1c2235;color:#fff;font:700 16px 'Public Sans';cursor:pointer;padding:0}.sopa .h{background:#16a34a}.sopa .s{background:#4A9BE8}.spal{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.spal span{background:#1c2235;color:#fff;padding:5px 10px;border-radius:999px;font-weight:700;font-size:13px}.spal .h{background:#16a34a;text-decoration:line-through}
.ahm{font-size:64px}.ahp{font:800 clamp(22px,6vw,34px) 'Barlow Condensed';letter-spacing:.08em;color:#fff;text-align:center}.snum button.ok{background:#16a34a}.snum button.no{background:#3f1d1d;color:#888}
.c4{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;background:#1e3a8a;padding:10px;border-radius:14px;width:min(94vw,460px)}.c4 button{aspect-ratio:1;border:0;background:none;padding:0;cursor:pointer}.c4 i{display:block;width:100%;height:100%;border-radius:50%;background:#0b1020}.c4 i.p1{background:#ef4444}.c4 i.p2{background:#facc15}
.sim{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(80vw,340px)}.sim button{aspect-ratio:1;border:0;border-radius:24px;opacity:.45;cursor:pointer;transition:opacity .1s}.sim button.on{opacity:1;box-shadow:0 0 30px #fff}
.p15{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:min(90vw,360px)}.p15 button{aspect-ratio:1;border:0;border-radius:12px;background:linear-gradient(160deg,#4A9BE8,#b3122a);color:#fff;font:800 28px 'Barlow Condensed';cursor:pointer}.p15 .z{background:transparent}
.wd{display:grid;grid-template-columns:repeat(5,58px);gap:6px}.wd span{height:58px;border:2px solid #3b4670;border-radius:8px;background:#1d2640;color:#fff;font:800 30px 'Public Sans';display:flex;align-items:center;justify-content:center}.wd .e{border-color:#8ea0d6}.wd .v{background:#16a34a;border-color:#16a34a}.wd .a{background:#ca8a04;border-color:#ca8a04}.wd .x{background:#374151;border-color:#374151}
.wk{display:flex;flex-direction:column;gap:6px;align-items:center;width:min(96vw,520px)}.wk div{display:flex;gap:4px;width:100%;justify-content:center}.wk button{flex:1;max-width:46px;height:52px;border:0;border-radius:8px;background:#4b5578;color:#fff;font:800 17px 'Public Sans';cursor:pointer;padding:0}.wk .w2{max-width:70px;flex:1.5}.wk .v{background:#16a34a}.wk .a{background:#ca8a04}.wk .x{background:#1f2433;color:#777}
.acq{font:700 clamp(20px,5vw,28px) 'Public Sans';color:#fff;text-align:center;line-height:1.35;margin:6px 0 16px;max-width:520px}
@media(max-width:560px){#juegoV .jcab{flex-wrap:wrap;gap:8px 10px;padding:10px 12px}#juegoV .jcab b{font-size:19px;flex:1}#juegoV .jinfo{order:9;flex-basis:100%;font-size:13px}#juegoV .jarea{padding:12px}}
.jayuda{color:#9aa0ab;font-size:13px;text-align:center}`;document.head.appendChild(st);
})();

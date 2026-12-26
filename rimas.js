// Dicionário de rimas: lista de palavras + regras de pronúncia do português do Brasil.
(function (root) {
const NOMES = `
amor dor flor cor calor sabor valor favor temor pavor rancor ardor fervor louvor cantor autor senhor pastor doutor trator motor interior exterior melhor pior maior menor redor esplendor beija-flor sonhador pescador lavrador lutador vencedor perdedor traidor sofredor computador elevador ventilador corredor cobertor compositor professor jogador matador caçador domador laçador bebedor pegador conquistador sedutor protetor salvador criador mentor tambor rumor clamor primor tenor licor vapor suor setor anterior superior multicor
coração paixão ilusão solidão razão emoção canção violão sertão chão mão pão não então ladrão irmão verão avião caminhão balcão portão botão fogão colchão perdão gratidão decisão traição separação relação situação oração devoção tentação sensação atenção intenção condição direção estação prisão visão missão pressão confusão discussão decepção recordação declaração provocação tradição religião multidão escuridão imensidão peão gavião pavão leão dragão trovão algodão feijão limão cartão sabão patrão refrão bordão grandão bonitão machão chorão empurrão arranhão puxão beijão calção macacão cordão carvão porão galpão mansão opção noção lição união questão contramão palavrão garrafão chimarrão pião são vão tão dão estão serão alemão cidadão cristão campeão exceção obrigação satisfação duração imaginação inspiração produção gravação obsessão agressão conexão reflexão
saudade verdade vontade idade cidade metade amizade felicidade liberdade maldade bondade claridade tempestade eternidade realidade novidade falsidade sinceridade lealdade infidelidade intimidade mocidade humildade vaidade simplicidade qualidade dificuldade necessidade velocidade ansiedade sociedade oportunidade possibilidade capacidade grade herdade beldade
vida ferida despedida partida bebida saída querida perdida comida batida medida corrida avenida subida descida lida ida recaída bandida atrevida escondida esquecida arrependida mordida investida guarida acolhida
lua rua nua sua tua crua falua perua charrua
noite açoite pernoite afoite
dia alegria poesia melodia fantasia companhia agonia nostalgia magia energia sintonia harmonia covardia ousadia moradia periferia ventania mania folia guia via fria tia cia vazia sadia romaria cantoria gritaria padaria alforria garantia cortesia hipocrisia rebeldia teimosia ironia euforia bateria porcaria correria montaria cavalaria sabedoria valentia luzia maresia pradaria covardia utopia sinfonia travessia anestesia alergia
céu véu chapéu réu troféu léu mausoléu fogaréu escarcéu
mar lugar olhar luar bar ar lar par azar celular altar colar pomar luar particular popular singular familiar solar polegar paladar calcanhar exemplar militar jaguar radar pilar vulgar hangar
mulher colher qualquer talher sequer bem-me-quer
beijo desejo queijo sertanejo vilarejo festejo ensejo cortejo despejo realejo gracejo lampejo percevejo molejo traquejo azulejo
olho abrolho repolho piolho ferrolho molho
olhos abrolhos
boca toca louca pouca rouca oca maloca pipoca fofoca mandioca carioca tapioca minhoca broca troca soca coca paçoca
rosto gosto desgosto agosto posto imposto encosto disposto oposto composto suposto
corpo
cama lama chama fama drama grama trama dama rama gama mama pijama programa telegrama panorama
lençol sol farol futebol anzol girassol rouxinol caracol paiol cachecol arrebol lençóis espanhol
saudades verdades
tempo contratempo passatempo
vento momento sentimento pensamento casamento sofrimento lamento juramento movimento talento alento tormento arrependimento relacionamento apartamento esquecimento firmamento relento cento lento sedento violento atento ciumento instrumento documento julgamento comportamento cimento fermento aumento acontecimento envolvimento rompimento conhecimento nascimento elemento assento
gente mente quente frente presente ausente diferente inocente carente ardente contente corrente semente serpente aguardente somente novamente finalmente simplesmente infelizmente loucamente perdidamente lentamente completamente eternamente certamente realmente urgente decente valente repente ambiente cliente paciente consciente indiferente inteligente sorridente evidente dependente envolvente dente crente nascente poente patente enchente recente permanente atraente adolescente acidente
vez talvez português xadrez três mês timidez lucidez embriaguez nudez palidez insensatez gravidez rapidez freguês francês inglês burguês cortês sensatez escassez vocês
você bebê porquê buquê cadê crochê clichê dublê comitê ipê dendê
fé café pé ré até mané jacaré maré rapé picolé chalé filé pontapé boné boné ralé migué cabaré igarapé sapé chulé olé rolé
paz capaz rapaz atrás demais jamais cais mais satanás faz traz ás incapaz voraz fugaz lilás aliás gás tenaz audaz eficaz trás
sinal final igual normal casal quintal varal carnaval natal mal sal local real especial total fatal legal banal animal jornal hospital capital punhal temporal rival leal cordial ideal original sensual casual vendaval cristal matagal canavial arraial social pessoal tribunal mortal imortal anormal curral bornal pedestal avental cafezal pantanal
fim assim jardim jasmim mim sim ruim enfim festim capim clarim carmim botequim alecrim marfim cetim motim estopim tamborim serafim amendoim gergelim cupim boletim
bom som tom dom batom garçom marrom neon moletom bombom tom
bem alguém ninguém também refém além armazém trem amém desdém porém cem harém vaivém vintém sem quem nem aquém parabéns
um nenhum algum comum jejum atum bebum
luz cruz jus avestruz capuz blues pus conduz seduz reluz produz traduz
azul sul baú blue tatu tabu baú urubu peru cru nu bambu caju menu angu xampu iglu
feliz raiz nariz matriz cicatriz aprendiz atriz país juiz giz verniz diz quis fiz perdiz imperatriz meretriz chafariz infeliz bis xis
voz algoz feroz veloz após nós avós arroz atroz foz noz sós
vós retrós
dois depois pois bois arroz
fogo jogo logo rogo afogo sufoco foco louco pouco rouco troco soco toco coco reboco barroco oco sufoco
hora agora aurora senhora embora fora outrora amora espora demora escora senhora caipora catapora vitrola viola escola esmola bola cola gaiola sacola carambola cartola camisola estola marola mola sola
história memória glória vitória escória trajetória divisória provisória satisfatória oratória
estrada madrugada namorada calçada escada jornada risada parada chegada entrada pegada invernada boiada moçada mancada noitada balada caminhada temporada cilada facada pancada pisada gelada amada porteirada passada enxada nada fada espada morada pousada cocada feijoada enseada almofada fachada alvorada queimada cavalgada vaquejada olhada virada ligada largada mesada revoada casada solteirada
estado pecado passado recado cuidado namorado soldado gado lado fado machado telhado culpado cansado apaixonado amado calado errado abandonado magoado gelado dourado sagrado coitado malvado cerrado roçado banhado bocado machucado desesperado pesado feriado delegado advogado cercado mercado casado noivado traçado noivado obrigado ligado aliado reinado cadeado lado
terra serra guerra berra encerra enterra
janela cela tela novela capela vela favela aquarela cinderela cancela panela sela bela ela donzela aquela tabela chinela costela sentinela tagarela querela flanela fivela tramela tigela amarela singela manivela passarela
capelo cabelo apelo gelo pesadelo camelo modelo desvelo zelo novelo selo pelo atropelo cotovelo tornozelo cerebelo paralelo belo martelo chinelo castelo amarelo duelo cogumelo singelo elo caramelo violoncelo rastelo
estrela telha orelha abelha centelha ovelha sobrancelha vermelha parelha grelha velha
espelho conselho joelho vermelho coelho aparelho trelho evangelho velho
caminho carinho vinho espinho ninho sozinho passarinho cavaquinho pinho vizinho moinho destino menino divino sino hino fino felino assassino cretino clandestino peregrino matutino feminino ensino benzinho amorzinho cantinho beijinho pouquinho jeitinho docinho pertinho juntinho devagarinho pergaminho burburinho redemoinho padrinho
rainha vizinha cozinha linha sozinha farinha galinha andorinha ladainha madrinha minha tinha vinha caipirinha estrelinha bainha rolinha varandinha moreninha cinturinha campainha
menina esquina rotina cortina gasolina piscina neblina colina buzina adrenalina cantina disciplina vitamina morfina cocaína heroína ruína sina oficina bailarina cristalina latina granfina divina lamparina botina
sina mina campina
moreno pequeno sereno veneno terreno aceno pleno obsceno ameno feno
morena pequena pena cena novena serena açucena arena antena quarentena melena verbena dezena
luto minuto bruto absoluto fruto tributo reduto astuto vulto culto tumulto insulto oculto adulto
luta fruta gruta labuta conduta batuta disputa escuta permuta
sorte morte forte norte corte porte esporte transporte suporte consorte passaporte recorte
porta horta torta morta aorta comporta
porto morto conforto torto horto aborto
canto encanto pranto santo espanto manto tanto enquanto portanto quanto quebranto acalanto recanto entretanto
planta garganta santa manta tanta janta anta
vestido marido sentido ouvido partido perdido querido bandido comprido gemido esquecido escondido arrependido dividido decidido ferido vivido proibido cupido tecido castigo amigo abrigo perigo inimigo antigo comigo contigo umbigo trigo consigo artigo mendigo jazigo figo ambíguo
amiga briga barriga cantiga intriga formiga fadiga antiga espiga viga urtiga
chuva luva uva curva viúva saúva
rio frio vazio desafio arrepio navio fio estio assobio pavio brio tio desvio calafrio sombrio sadio macio doentio casario elogio plantio gentio baixio
segredo medo cedo dedo enredo rochedo brinquedo arvoredo degredo folguedo passaredo azedo bruxedo
vinte ouvinte seguinte requinte pedinte
carta quarta farta marta
quarto farto parto infarto lagarto
mesa certeza tristeza beleza surpresa princesa natureza fraqueza riqueza pobreza firmeza frieza leveza delicadeza presa defesa despesa cereza cerveja igreja inveja bandeja peleja sertaneja cereja avareza gentileza represa fortaleza correnteza pureza clareza nobreza grandeza safadeza esperteza tesa acesa indefesa empresa sobremesa incerteza
peso preso aceso desprezo ileso indefeso obeso teso surpreso
copo topo sopro
garrafa safa estafa girafa tarrafa
cachaça graça praça taça raça fumaça desgraça ameaça caça massa carcaça trapaça vidraça mordaça vinhaça pirraça couraça carroça roça palhoça moça poça fossa bossa nossa troça
abraço laço braço passo espaço pedaço fracasso cansaço aço palhaço compasso embaraço regaço traço bagaço cabaço mormaço estardalhaço escasso inchaço
lembrança esperança criança confiança dança aliança vingança bonança segurança mudança distância infância herança cobrança balança lança mansa trança ganância importância elegância ânsia constância circunstância fragrância
romance chance alcance lance relance nuance balanço descanso avanço ranço
paciência ausência consciência inocência presença diferença sentença doença crença indiferença convivência experiência existência violência essência desavença nascença licença ofensa recompensa imensa intensa independência resistência coincidência decadência carência tendência frequência
silêncio juízo sorriso paraíso aviso granizo improviso preciso piso guizo indeciso conciso prejuízo riso liso
brisa camisa pesquisa divisa risa lisa baliza poetisa
rosa prosa formosa gostosa cheirosa amorosa saudosa mentirosa teimosa orgulhosa maravilhosa perigosa preciosa silenciosa carinhosa poderosa famosa fogosa manhosa vaidosa caprichosa mimosa glosa
gostoso amoroso saudoso mentiroso teimoso orgulhoso maravilhoso perigoso precioso silencioso carinhoso poderoso famoso fogoso manhoso vaidoso formoso ciumoso bondoso nervoso medroso idoso repouso pouso esposo gozo
esposa raposa mariposa lousa pousa coisa loisa
ouro couro touro tesouro besouro namoro choro coro soro calouro louro estouro agouro matadouro bebedouro nascedouro duradouro
loura moura vassoura lavoura cenoura tesoura
saia praia tocaia vaia gandaia arraia raia laia samambaia cobaia baia atalaia
areia teia veia lua-cheia sereia ceia cadeia aldeia meia cheia feia candeia colmeia ideia plateia estreia assembleia odisseia geleia boleia centopeia
meio seio receio recreio passeio freio esteio correio enleio rodeio alheio cheio feio devaneio galanteio anseio tiroteio sorteio veraneio
primeiro janeiro fevereiro boiadeiro violeiro travesseiro dinheiro cavaleiro companheiro verdadeiro terreiro cheiro parceiro solteiro inteiro derradeiro cruzeiro passageiro mensageiro brasileiro mineiro vaqueiro caminhoneiro prisioneiro forasteiro tabuleiro nevoeiro candeeiro braseiro roteiro cativeiro coqueiro barreiro poleiro galinheiro fazendeiro garimpeiro carreiro tropeiro sanfoneiro pandeiro cancioneiro guerreiro aventureiro ligeiro certeiro seresteiro bagunceiro cachaceiro fofoqueiro
porteira cadeira bandeira fogueira poeira ladeira cachoeira feira madeira besteira brincadeira companheira solteira verdadeira primeira inteira beira goteira geladeira lareira mangueira figueira palmeira roseira barreira carreira cartucheira fronteira esteira trincheira cegueira zoeira bebedeira choradeira saideira rasteira asneira guerreira mineira brasileira cachaceira parceira cristaleira peneira bobeira doideira caipira mentira lira ira vira mira safira
sexta-feira segunda-feira
jeito peito defeito direito efeito respeito perfeito feito leito sujeito preconceito conceito aceito suspeito estreito eleito prefeito proveito despeito desfeito satisfeito parapeito
suspeita receita colheita espreita perfeita direita estreita desfeita
noivo novo povo ovo corvo estorvo polvo renovo
nova prova cova trova sova alcova
nome fome homem renome sobrenome cognome jovem ontem virgem viagem imagem coragem paisagem mensagem bagagem miragem passagem bobagem vantagem linguagem homenagem garagem selvagem sacanagem malandragem estiagem pastagem reportagem tatuagem margem personagem roupagem carruagem ferragem folhagem aragem triagem origem vertigem fuligem
sonho risonho medonho tristonho enfadonho
vergonha pamonha fronha cegonha maconha peçonha
manhã amanhã fã irmã maçã hortelã lã divã avelã talismã cristã romã anã vilã
mundo fundo segundo profundo vagabundo imundo moribundo oriundo raimundo
ponto conto encontro desconto pronto tonto confronto
ponta conta afronta tonta pronta ponte horizonte fonte monte aponte
onda sonda ronda redonda conda
banda varanda ciranda quitanda demanda lavanda propaganda
bando mando comando quando contrabando
lenda fazenda prenda tenda agenda renda emenda contenda encomenda oferenda venda
vela pele febre greve leve breve neve
leite deleite enfeite azeite aceite
carro barro cigarro jarro catarro escarro sarro pigarro
garra farra marra amarra barra algazarra cigarra guitarra bizarra
mágoa água trégua légua régua língua míngua
pássaro máscara lágrima pálpebra
castigo
perfume ciúme costume volume lume cume queixume estrume cardume vaga-lume
rima clima cima vítima prima obra-prima estima lástima esgrima autoestima
música única última súplica túnica
abismo destino ritmo
papel cruel anel mel fel fiel hotel motel aluguel céu quartel carretel coronel bordel pincel painel infiel cordel plantel corcel carrossel bacharel tropel
vil mil abril anil barril fuzil funil gentil infantil varonil perfil brasil canil juvenil cantil
rei lei sei hei grei frei
boi oi foi depois herói dói mói constrói
pai cai vai sai ai uai samurai
mãe
eu meu seu teu deus adeus breu museu plebeu judeu ateu europeu camafeu apogeu pneu
casa asa brasa rasa vaza gaza
caso acaso atraso ocaso vaso prazo raso parnaso descaso
pedra hera quimera primavera fera espera era sincera austera atmosfera esfera cratera tapera galera megera
sincero severo austero zero clero bolero desespero tempero exagero lero-lero
quarta
cheia
data nata mata prata gravata serenata sucata cascata mulata barata ingrata exata pirata nata bravata lata sonata errata cantata
fato gato mato prato retrato contrato sapato rato barato ingrato exato trato boato anonimato formato relato candidato
festa testa floresta seresta honesta modesta aresta orquestra resta fresta funesta besta
resto gesto protesto modesto honesto manifesto pretexto texto contexto cesto indigesto
vista pista artista conquista lista revista entrevista paulista egoísta otimista motorista turista pessimista batista crista
risco disco petisco cisco arisco marisco corisco aprisco
pista
seta caneta gaveta careta planeta cometa borboleta letra preta violeta bicicleta chupeta poeta meta reta completa discreta secreta predileta direta seleta atleta profeta
preto soneto gueto dueto projeto afeto completo discreto secreto direto teto neto feto objeto inquieto concreto quieto
beco seco eco boteco boneco treco xaveco
boneca caneca soneca peteca biblioteca discoteca meleca
rede sede parede verde pede vede cede
chave nave grave suave clave entrave trave ave
bota rota nota derrota gota cota idiota anedota gaivota garota marmota nota
voto devoto foto moto remoto ignoto terremoto piloto controle-remoto garoto esgoto maroto broto
volta revolta escolta solta
abraço
culpa desculpa polpa roupa
sorriso
sangue bangue mangue
seresta
truque batuque toque retoque choque enfoque bloqueio
moleque leque cheque chique
cinza
cruzado
corda acorda discorda borda horda
fada
lado
barco arco charco marco
`;
// verbos regulares, dos quais o app tira as formas mais usadas em letra
const AR = `amar chorar sonhar cantar tocar dançar voltar ficar deixar beijar abraçar lembrar esperar olhar falar gritar calar ligar mandar chamar jurar enganar machucar magoar perdoar acabar começar terminar tentar cansar largar pegar apagar acordar deitar levantar sentar andar caminhar viajar passar parar pensar achar encontrar procurar buscar levar gostar odiar desejar implorar rezar brigar apaixonar namorar casar separar abandonar morar entrar chegar mudar voar pousar cuidar amarrar soltar virar jogar apostar ganhar lutar errar acertar provar negar aceitar confessar contar cobrar pagar comprar roubar matar curar sarar sangrar queimar esquentar esfriar gelar congelar nevar molhar secar lavar limpar sujar rasgar costurar colar quebrar arrumar bagunçar trancar fechar abusar usar gastar guardar juntar somar sobrar faltar bastar importar suportar aguentar carregar empurrar puxar apertar encostar tirar colocar trocar emprestar devorar beliscar arranhar rolar balançar girar rodar remar nadar mergulhar afundar flutuar navegar pescar plantar brotar regar cavalgar galopar laçar domar tropeçar escorregar levitar brilhar iluminar clarear escurecer enxergar observar espiar vigiar escutar sussurrar murmurar suspirar respirar soprar assobiar festejar brindar embriagar embebedar tomar fumar provocar tentar seduzir conquistar encantar enfeitiçar hipnotizar delirar pirar surtar enlouquecer desabafar desabar despencar desmoronar superar recuperar reparar consertar remendar recomeçar continuar durar demorar atrasar adiantar apressar aproximar afastar isolar evitar ignorar bloquear stalkear postar curtir disfarçar inventar imaginar acreditar duvidar desconfiar confiar entregar revelar declarar explicar perguntar questionar reclamar julgar culpar condenar libertar escapar arriscar topar combinar marcar anotar assinar rabiscar desenhar pintar enfeitar perfumar arrepiar excitar acariciar alisar afagar mimar agradar bajular humilhar pisar esmagar detonar arrasar arruinar estragar envenenar adoçar temperar saborear jantar almoçar cozinhar trabalhar descansar cochilar despertar madrugar pernoitar visitar convidar apresentar abençoar adorar louvar orar pecar`.split(/\s+/);
const ER = `sofrer viver morrer correr beber comer perder vender aprender entender prender render depender responder esconder esquecer aquecer amanhecer anoitecer adormecer amadurecer envelhecer enlouquecer aparecer desaparecer conhecer reconhecer merecer oferecer obedecer permanecer acontecer enfraquecer endurecer nascer crescer descer vencer convencer escolher recolher acolher encolher bater combater debater meter prometer remeter submeter mexer lamber tremer temer gemer tecer bater dever escrever percorrer socorrer ocorrer surpreender arrepender acender ofender defender pretender estender compreender dissolver resolver devolver envolver revolver mover comover promover remover chover escurecer estremecer empobrecer florescer`.split(/\s+/);
const IR = `partir sentir mentir fugir sorrir dormir pedir seguir perseguir conseguir servir ferir preferir sumir assumir resumir abrir cobrir descobrir encobrir subir existir desistir insistir resistir persistir assistir permitir admitir omitir demitir transmitir dividir decidir invadir iludir agredir impedir despedir repetir competir vestir investir despir medir proibir exibir curtir discutir fingir atingir dirigir exigir reagir agir ungir unir reunir punir banir consumir confundir fundir engolir polir explodir aplaudir ouvir consentir ressentir pressentir divertir refletir suspender cumprir garantir cuspir tossir latir aderir digerir sugerir extinguir distinguir redimir reprimir oprimir imprimir espremer traduzir conduzir seduzir reduzir produzir introduzir luzir reluzir possuir destruir construir instruir diminuir concluir incluir excluir evoluir fluir influir poluir contribuir distribuir substituir cair sair trair atrair distrair subtrair recair contrair`.split(/\s+/);
const EXTRA = `é há já lá cá dá vá pá chá sofá maracujá sabiá orixá alvará crachá guaraná fubá gambá pajé estará será terá fará dirá virá só pó nó dó vó avó cipó paletó forró xodó jiló mocotó bozó vi li ri ti si aqui ali ouvi caqui saci colibri guarani abacaxi jabuti bisturi sou vou dou estou ou falou sei tem vem têm vêm põe compõe expõe dispõe opõe mões vens tens
quero espero venero supero sinto minto pressinto labirinto instinto vinho-tinto cinto tinto extinto distinto recinto
faço desfaço refaço posso nosso osso grosso esforço almoço poço moço pescoço colosso alvoroço
digo sigo brigo ligo consigo prossigo peço começo endereço preço apreço tropeço avesso berço sucesso regresso excesso processo confesso acesso ingresso progresso
fazer dizer trazer querer poder saber ser ter ver crer ler haver prazer lazer amanhecer anoitecer afazer bem-querer malmequer rever prever caber valer reter conter manter obter entreter deter mister
vir ir rir convir intervir porvir devir elixir
volto solto revolto envolto
dela aquela dele aquele nele pele repele impele leve levei
nunca junto assunto conjunto defunto pergunto
sempre
muito gratuito intuito circuito fortuito
outra outro
tudo mudo surdo absurdo escudo veludo estudo contudo sobretudo agudo miúdo graúdo cascudo bigodudo
ajuda muda aguda miúda bermuda saúda
cura loucura ternura doçura procura amargura aventura jura cintura altura pintura figura ruptura mistura fechadura fartura moldura armadura escultura sepultura criatura costura candura fervura formosura gostosura travessura pura dura escura segura madura futura
escuro muro puro futuro seguro maduro juro duro apuro obscuro prematuro furo
nuvem
quem
sangra negra regra
porre morre corre torre socorre escorre
sofre cofre
doce fosse posse trouxe precoce
hoje foge
alma calma palma
paz
crise reprise deslize vitrine
time vitrine regime sublime crime filme firme
costa resposta aposta proposta encosta mostra bosta
frase quase fase base
passe classe impasse desenlace enlace face disfarce
parte arte aparte baluarte estandarte destarte
tarde covarde alarde arde
verde perde
cobre pobre nobre descobre
ilha filha maravilha trilha armadilha partilha mantilha virilha quadrilha pilha cartilha brilha
filho brilho trilho milho gatilho empecilho andarilho exílio auxílio
palha batalha falha navalha mortalha malha toalha medalha muralha migalha gargalha canalha
galho atalho trabalho orvalho retalho carvalho baralho cascalho agasalho chocalho
folha escolha bolha rolha
lenha senha desenha resenha brenha
banho estranho tamanho rebanho castanho ganho assanho
manha façanha montanha aranha castanha piranha campanha estranha entranha
unha testemunha cunha
rancho gancho carrancho
bicho capricho lixo nicho rabicho cochicho
fecho trecho desfecho
flecha brecha
baixo capacho riacho cacho macho penacho despacho facho relaxo
caixa faixa graxa taxa racha tacha
prancha mancha lancha
nudez
hino
ferro desterro enterro berro erro cerro
seca beca
mala bala sala fala gala vala cabala escala rala
ralo galo calo talo embalo intervalo cavalo regalo gargalo estalo abalo badalo
belas
vila argila tequila mochila fila tranquila
tranquilo aquilo quilo asilo sigilo vacilo estilo mamilo
bolso reembolso
lobo bobo globo
boba arroba
bica rica dica fica música-rica
rico pico tico mico bico maxixo
sítio
lábio sábio
próprio
ódio episódio pódio
rádio estádio
remédio tédio prédio assédio
mistério cemitério critério império adultério sério
miséria matéria artéria bactéria séria
janelas flores amores dores cores valores
corações paixões ilusões canções emoções razões violões
sinais finais iguais normais casais quintais rivais
momentos sentimentos pensamentos ventos
beijos desejos
anéis papéis cruéis fiéis
sóis faróis lençóis caracóis heróis`;

const V = "aeiou";
const semAc = s => s.normalize("NFD").replace(/[\u0300\u0301\u0302\u0308]/g, "").normalize("NFC"); // guarda til e cedilha
const ehVogal = c => /[aeiouãõ]/.test(semAc(c || ""));
// posições dos núcleos silábicos
function nucleos(w) {
  const n = [];
  for (let i = 0; i < w.length; i++) {
    const c = w[i];
    if (!ehVogal(c)) continue;
    const ant = w[i - 1], prox = w[i + 1];
    if (c === "u" && (ant === "q" || ant === "g") && ehVogal(prox) && !(ant === "g" && /[ao]/.test(semAc(prox)) && 0)) continue;
    const ultimo = n[n.length - 1];
    if (/[iu]/.test(c) && ultimo === i - 1 && !(c === semAc(w[i - 1]))) {
      const dep = w.slice(i + 1);
      const hiato = /^nh/.test(dep) || /^[lrmnz]$/.test(dep) || /^[mnr][^aeiouãõáéíóúâêô]/.test(dep);
      if (!hiato) continue; // semivogal
    }
    if (/[eo]/.test(c) && /[ãõ]/.test(w[i - 1] || "")) continue; // ão, ãe, õe
    n.push(i);
  }
  return n;
}
function tonica(w, n) {
  let k = n.findIndex(i => /[áéíóúâêô]/.test(w[i]));
  if (k >= 0) return k;
  k = n.findIndex(i => /[ãõ]/.test(w[i]));
  if (k >= 0) return k;
  if (n.length > 1 && /(?:[aeo]s?|am|em|ens)$/.test(w) && n[n.length - 1] >= w.length - 3) {
    const u = w[w.length - 1] === "s" ? w.length - 2 : w.length - 1;
    if (/(am|em|ens)$/.test(w) || n[n.length - 1] === u) return n.length - 2;
  }
  return n.length - 1;
}
function som(t, atona) {
  t = semAc(t);
  if (atona) t = t.replace(/am$/, "ãu").replace(/e(s?)$/, "i$1").replace(/o(s?)$/, "u$1").replace(/oa(s?)$/, "ua$1");
  t = t.replace(/ão/g, "ãu").replace(/e[mn](s?)$/, "ẽi$1")
    .replace(/ch/g, "X").replace(/lh/g, "L").replace(/nh/g, "N")
    .replace(/qu(?=[ei])/g, "k").replace(/gu(?=[ei])/g, "G").replace(/qu/g, "ku")
    .replace(/s?c(?=[ei])/g, "S").replace(/s?ç|ss|xc/g, "S").replace(/g(?=[ei])/g, "j").replace(/c/g, "k").replace(/g/g, "G")
    .replace(/([aeiouãõ])s(?=[aeiouãõ])/g, "$1z").replace(/z$/, "s").replace(/s/g, "S")
    .replace(/l(?![aeiouãõhr])/g, "u").replace(/m(?![aeiouãõ])/g, "n").replace(/x/g, "X").replace(/h/g, "").replace(/rr/g, "R");
  // "paz" e "mais", "luz" e "azuis": no canto brasileiro soam com i antes do s final
  if (!atona) t = t.replace(/^([aeou])S$/, "$1iS");
  return t;
}
const cache = new Map();
function analisa(p) {
  const w = p.toLowerCase().trim().split(/[-\s]/).pop().replace(/[^a-zà-ú]/g, "");
  if (cache.has(w)) return cache.get(w);
  const n = nucleos(w);
  let r = null;
  if (n.length) {
    const k = tonica(w, n), chave = som(w.slice(n[k]), k < n.length - 1);
    r = { w, silabas: n.length, tonica: k, chave, vogais: chave.replace(/[^aeiouãõẽ]/g, "") };
  }
  cache.set(w, r);
  return r;
}
function silabas(p) { // separação simples, para escolher onde o acorde entra
  const w = p, n = nucleos(p.toLowerCase()), out = [];
  if (n.length < 2) return [p];
  let ini = 0;
  for (let k = 1; k < n.length; k++) {
    let a = n[k - 1] + 1; const b = n[k];
    while (a < b && ehVogal(w[a].toLowerCase()) && !/[qg]/i.test(w[a - 1])) a++;
    const m = w.slice(a, b).toLowerCase();
    let corte = b;
    if (m.length === 1) corte = a;
    else if (m.length > 1) corte = /(?:[bcdfgptv][lr]|[cln]h|[qg]u)$/.test(m) ? b - 2 : b - 1;
    if (corte > ini) { out.push(w.slice(ini, corte)); ini = corte; }
  }
  out.push(w.slice(ini));
  return out;
}
const base = new Map();
const poe = (w, v) => { if (w && !base.has(w)) base.set(w, v); };
(NOMES + " " + EXTRA).split(/\s+/).forEach(w => poe(w, 0));
AR.forEach(v => { if (!/ar$/.test(v)) return poe(v, 1);
  const r = v.slice(0, -2), q = r.replace(/c$/, "qu").replace(/g$/, "gu").replace(/ç$/, "c");
  [v, r + "ando", r + "ado", r + "ada", q + "ei", r + "ou", r + "ava", r + "asse", r + "aria", r + "arei", r + "ará"].forEach(x => poe(x, 1)); });
[[ER, "e"], [IR, "i"]].forEach(([L, t]) => L.forEach(v => {
  poe(v, 1);
  if (!/[ei]r$/.test(v)) return;
  const r = v.slice(0, -2), voc = /[aou]$/.test(r) && !/[qg]u$/.test(r), i = voc ? "í" : "i", tt = v.slice(-2, -1);
  [r + tt + "ndo", r + tt + "ria", r + tt + "rei", r + tt + "rá", r + i + "a", r + (tt === "e" ? "eu" : "iu"), r + (voc ? "í" : "i")].forEach(x => poe(x, 1));
  if (!/(abrir|cobrir|escrever)$/.test(v)) [r + i + "do", r + i + "da"].forEach(x => poe(x, 1));
  if (/uzir$/.test(v)) base.delete(r + "i");
}));
function rimas(p) {
  const a = analisa(p);
  if (!a) return null;
  const perf = [], aprox = [];
  base.forEach((verbo, w) => {
    const b = analisa(w);
    if (!b || b.w === a.w) return;
    const o = { w, s: b.silabas, v: verbo };
    if (b.chave === a.chave) perf.push(o);
    else if (b.vogais === a.vogais && !verbo && b.vogais) aprox.push(o);
  });
  const ord = (x, y) => x.v - y.v || x.w.localeCompare(y.w, "pt");
  return { info: a, perf: perf.sort(ord), aprox: aprox.sort(ord) };
}
root.Rimas = { rimas, analisa, silabas, total: base.size };
})(typeof window === "undefined" ? globalThis : window);

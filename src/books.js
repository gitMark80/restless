// Restless Faith Pocket Guides — the books published by Restless Faith
// Media under the pen name M. B. Reston. Pure data + matching; rendered by
// BookCard / BooksModal in App.jsx.
//
// Order matters in BOOKS: matchBook() returns the FIRST pattern that hits, so
// the more specific books are listed before the broad ones (e.g. idolatry
// before the general Protestant book, "why a priest" before self-examination).
// `series` is the book's number on the cover and is what the modal sorts by.

export const AMAZON_TAG = "restlessfaith-20";

const amazon = (asin) => `https://www.amazon.com/dp/${asin}`;

export const BOOKS = [
  {
    id: "idolatry",
    cover: "/covers/idolatry.jpg",
    series: 9,
    title: "I Thought That Was Idolatry",
    subtitle: "What the Bible Really Says About Statues, Relics, and Catholic Devotion",
    url: amazon("B0HN8X7F2W"),
    tagline: {
      en: "For anyone who looks at statues, relics, and candles and wonders whether Catholics broke the commandment — read with the Bible open.",
      es: "Para quien mira estatuas, reliquias y velas y se pregunta si los católicos rompieron el mandamiento — con la Biblia abierta.",
    },
    pattern:
      /idol|statue|graven image|relic|venerat|bow(ing)? (to|down)|kiss(ing)? (the|a) (statue|cross|icon)|icon|crucifix|scapular|rosary beads|superstition|[ií]dolo|estatua|imagen (tallada|esculpida)|reliquia|venerar|inclinarse|supersticion|supersticioso/,
  },
  {
    id: "confess-priest",
    cover: "/covers/confess-priest.jpg",
    series: 2,
    title: "Why Do Catholics Confess to a Priest?",
    subtitle: "Can't I Just Tell God?",
    url: amazon("B0HJWK8LH1"),
    tagline: {
      en: "If you've ever thought 'I can just tell God directly,' this walks through John 20, the early Church, and what actually happens in the confessional — fears included.",
      es: "Si alguna vez pensaste «puedo decírselo a Dios directamente», este libro recorre Juan 20, la Iglesia primitiva y lo que realmente pasa en el confesionario — miedos incluidos.",
    },
    pattern:
      /confess(ing|ion)? to (a )?priest|why (a )?priest|tell god directly|just (tell|confess to|ask) god|priest forgive|absolution|afraid of confession|scared of confession|first confession|haven'?t been to confession|years since confession|confesar(me)? (con|a) (un )?sacerdote|por qu[eé] (un )?sacerdote|decirle a dios directamente|absoluci[oó]n|miedo a la confesi[oó]n|primera confesi[oó]n/,
  },
  {
    id: "online-mass",
    cover: "/covers/online-mass.jpg",
    series: 4,
    title: "Online Mass Doesn't Count",
    subtitle: "You Need the Eucharist",
    url: amazon("B0HKMHJX4L"),
    tagline: {
      en: "For anyone who got used to Mass on a screen — or who wonders whether showing up in person still matters — with a gentle four-Sunday path back.",
      es: "Para quien se acostumbró a la Misa por pantalla — o se pregunta si ir en persona sigue importando — con un camino suave de cuatro domingos de regreso.",
    },
    pattern:
      /online mass|virtual mass|livestream|live[- ]stream|mass on (tv|youtube|a screen|my phone)|watch(ing)? mass|sunday obligation|(have|do i have|need) to go to mass|skip(ping)? mass|miss(ing|ed)? mass|homebound|misa (en l[ií]nea|virtual|por internet|por televisi[oó]n)|ver (la )?misa|obligaci[oó]n dominical|faltar a misa|tengo que ir a misa/,
  },
  {
    id: "hate-sin",
    cover: "/covers/hate-sin.jpg",
    series: 8,
    title: "Hate the Sin, Love the Sinner",
    subtitle: "What Christian Love Actually Requires",
    url: amazon("B0HLYGTHC8"),
    tagline: {
      en: "For when the 'sinner' is someone you love, or someone who hurt you — how to speak truth without contempt, offer mercy without excuses, and set boundaries without giving up on a person.",
      es: "Para cuando el «pecador» es alguien a quien amas, o alguien que te hirió — cómo decir la verdad sin desprecio, ofrecer misericordia sin excusas y poner límites sin rendirse con la persona.",
    },
    pattern:
      /hate the sin|love the sinner|living in sin|friend (is|who is) (gay|trans|living)|\b(gay|trans|transgender|lgbt)\b|cohabit|living together|boundar(y|ies)|forgive (someone|him|her|them|my)|how (do|can|should) i (love|treat|respond to|talk to) (someone|a friend|my (mom|dad|brother|sister|son|daughter|friend)) who|judg(e|ing|mental)|correct(ing)? (a|my|someone)|enabl(e|ing)|odia el pecado|ama al pecador|viviendo en pecado|l[ií]mites|perdonar a|c[oó]mo (amo|trato|hablo con) a (alguien|mi (mam[aá]|pap[aá]|hermano|hermana|hijo|hija|amigo|amiga)) que|juzgar/,
  },
  {
    id: "the-goal",
    cover: "/covers/the-goal.jpg",
    series: 7,
    title: "The Goal",
    url: amazon("B0HLY987S3"),
    tagline: {
      en: "For husbands, wives, and parents who want their family in heaven — marriage, family prayer, forgiveness, and the small daily choices that teach a household to follow Jesus.",
      es: "Para esposos, esposas y padres que quieren a su familia en el cielo — matrimonio, oración en familia, perdón y las pequeñas decisiones diarias que enseñan a un hogar a seguir a Jesús.",
    },
    pattern:
      /raise (my )?(kids|children)|raising (catholic|my|our) (kids|children)|my (son|daughter|kids|children|teen)|family prayer|pray (as|with) (a|my|our) family|domestic church|my (wife|husband|marriage|spouse)|parent(ing|s)? |pass (on|down) the faith|kids? (don'?t|won'?t) (want to )?go to mass|criar (a )?(mis )?hijos|mis hijos|mi (hijo|hija)|orar en familia|iglesia dom[eé]stica|mi (esposa|esposo|matrimonio)|transmitir la fe/,
  },
  {
    id: "sinner-mirror",
    cover: "/covers/sinner-mirror.jpg",
    series: 10,
    title: "The Sinner in the Mirror",
    subtitle: "Before You Judge Others, Let Christ Change You",
    url: amazon("B0HNBQ8N6T"),
    tagline: {
      en: "For anyone ready to look honestly at their own choices, prepare for Confession, and begin again — without drowning in shame or endless self-scrutiny.",
      es: "Para quien está listo para mirar con honestidad sus propias decisiones, prepararse para la Confesión y empezar de nuevo — sin ahogarse en vergüenza ni en un escrutinio interminable.",
    },
    pattern:
      /examination of conscience|examine my conscience|am i a (bad|good) person|keep (sinning|falling|committing)|same sins?|struggl(e|ing) with (sin|the same)|scrupul|guilt|shame|ashamed|hypocri|how do i change|stop sinning|repent|contrition|penance|examen de conciencia|soy (una )?mala persona|sigo (pecando|cayendo)|mismos pecados|escr[uú]pulo|culpa|verg[uü]enza|hip[oó]crita|c[oó]mo cambio|dejar de pecar|arrepent|contrici[oó]n|penitencia/,
  },
  {
    id: "raised-catholic",
    cover: "/covers/raised-catholic.jpg",
    series: 3,
    title: "I Was Raised Catholic",
    subtitle: "The Faith So Many People Leave Without Ever Learning",
    url: amazon("B0HJSW21JN"),
    tagline: {
      en: "For cradle Catholics who drifted, never really understood it, or are quietly wondering whether to come back — seven familiar claims tested against what the Church actually teaches.",
      es: "Para católicos de cuna que se alejaron, nunca lo entendieron del todo, o se preguntan en silencio si volver — siete afirmaciones conocidas puestas a prueba frente a lo que la Iglesia realmente enseña.",
    },
    pattern:
      /raised catholic|cradle catholic|grew up catholic|was catholic|used to (be|go)|lapsed|fallen away|fell away|stopped going|haven'?t been to (mass|church)|come back to (the church|church|mass|the faith)|return(ing)? to (the church|church|the faith)|revert|left the church|leaving the church|why (do|should) i (go|stay)|cafeteria catholic|catholic guilt|i know what the church teaches|crec[ií] cat[oó]lic|de cuna|me alej[eé]|dej[eé] de ir|volver a (la iglesia|misa|la fe)|regresar a la iglesia|alejad[oa] de la iglesia/,
  },
  {
    id: "protestants",
    cover: "/covers/protestants.jpg",
    series: 1,
    title: "Why Good Protestants Become Catholic",
    subtitle: "And Why Catholics Who Don't Know Their Faith Often Leave",
    url: amazon("B0HJPN317Z"),
    tagline: {
      en: "For anyone wrestling with sola scriptura, the papacy, Mary, or the Eucharist — and wondering why serious Protestants keep following Scripture and history into the Catholic Church.",
      es: "Para quien lucha con la sola scriptura, el papado, María o la Eucaristía — y se pregunta por qué tantos protestantes serios terminan siguiendo la Escritura y la historia hasta la Iglesia católica.",
    },
    pattern:
      /protestant|evangelical|baptist|lutheran|methodist|presbyterian|pentecostal|non[- ]?denominational|sola (scriptura|fide)|faith alone|bible alone|scripture alone|once saved|justification by faith|is the pope|papacy|papal|infallib|peter.*(first|rock)|first pope|pray(ing)? to (mary|the saints|saints)|worship mary|mary.*(worship|queen|mother of god)|purgatory|call (him|anyone|priests?) father|apocrypha|deuterocanon|(why|how) (catholic|the church).*(different|wrong)|reformation|luther|calvin|cross(ing)? the tiber|convert(ed|ing)? (to|from)|protestante|evang[eé]lic|bautista|luteran|sola fe|solo la biblia|papado|papal|infalib|primer papa|ador\w* a (mar[ií]a|los santos)|rez\w* a (mar[ií]a|los santos)|purgatorio|reforma|lutero|calvino/,
  },
  {
    id: "jesus-taught",
    cover: "/covers/jesus-taught.jpg",
    series: 6,
    title: "What Jesus Taught Us",
    url: amazon("B0HLBNFFC6"),
    tagline: {
      en: "What did Jesus actually expect his followers to do after the Ascension? A Church, a pastoral office, the Eucharist, forgiveness, mission — Catholic life as a response to him, not an addition.",
      es: "¿Qué esperaba Jesús que hicieran sus seguidores después de la Ascensión? Una Iglesia, un oficio pastoral, la Eucaristía, el perdón, la misión — la vida católica como respuesta a él, no como añadido.",
    },
    pattern:
      /did jesus (actually |really |even )?(start|found|establish|create)|jesus (started|founded|established) the church|apostolic (succession|authority)|great commission|what did jesus (command|teach|want|say to do)|re[- ]?sacrific|sacrifice (of the )?mass|mass (is|as) (a )?sacrifice|why (do we )?need (a|the) church|church (vs|versus|or) jesus|just (me|you) and jesus|jes[uú]s fund[oó] la iglesia|sucesi[oó]n apost[oó]lica|gran comisi[oó]n|qu[eé] (mand[oó]|ense[ñn][oó]) jes[uú]s|sacrificio de la misa|para qu[eé] (la|una) iglesia|solo jes[uú]s y yo/,
  },
  {
    id: "the-point",
    cover: "/covers/the-point.jpg",
    series: 5,
    title: "The Point",
    subtitle: "Everything Points to Jesus Christ",
    url: amazon("B0HKPT3B7H"),
    tagline: {
      en: "Catholic life can look crowded — creeds, saints, devotions, rules. This asks one question of all of it: where is Jesus here? For anyone who wants Christ at the center, not buried under the rest.",
      es: "La vida católica puede parecer abarrotada — credos, santos, devociones, reglas. Este libro hace una sola pregunta a todo ello: ¿dónde está Jesús aquí? Para quien quiere a Cristo en el centro, no enterrado bajo lo demás.",
    },
    pattern:
      /where is jesus|what'?s the point|so many (rules|saints|devotions|traditions)|too many rules|religion (vs|versus|or|not) relationship|relationship (with jesus|not religion)|about jesus or|jesus or the church|lost sight of jesus|focus on (jesus|christ)|christ[- ]centered|d[oó]nde est[aá] jes[uú]s|cu[aá]l es el (punto|sentido)|tantas (reglas|devociones|tradiciones)|religi[oó]n o relaci[oó]n|relaci[oó]n con jes[uú]s|centrado en cristo/,
  },
  {
    id: "seven-sins-seven-virtues",
    cover: "/covers/seven-sins-seven-virtues.webp",
    series: 11,
    title: "Seven Sins. Seven Virtues.",
    subtitle: "Breaking the Habits That Keep Us from God",
    author: "M. B. Reston",
    dateModified: "2026-11-29",
    affiliateUrl: "https://www.amazon.com/dp/B0HT7V5G2B/ref=cm_sw_r_as_gl_api_gl_i_GZ3MJPDJQWPRH5M8DTGR?linkCode=ml1&tag=restlessfaith-20&linkId=48a3d3a8b0fae85231426ecc3939fa8d&gaOptInStatus=true",
    tagline: {"en":"A Catholic guide to recognizing the seven capital sins and cultivating the virtues that help us break harmful habits and grow closer to God.","es":"Una guía católica para reconocer los siete pecados capitales y cultivar las virtudes que nos ayudan a romper hábitos dañinos y acercarnos a Dios. (Solo en inglés.)"},
    url: amazon("B0HT7V5G2B"),
    description: "Why do we repeat choices we know are harmful? Seven Sins. Seven Virtues. explores the seven capital sins and the virtues that help us turn away from them.\n\nFrom pride and envy to anger, sloth, greed, gluttony, and lust, this Catholic pocket guide invites readers to recognize habits that keep them from God and take practical steps toward a life shaped by virtue and grace.\n\nBook 11 in the Restless Faith Pocket Guides series.",
    pattern: /seven sins[. ,]+seven virtues|seven (deadly|capital) sins|seven (contrary|opposing) virtues|siete pecados capitales|siete virtudes opuestas/,
  },
  {
    id: "is-that-what-jesus-meant",
    cover: "/covers/is-that-what-jesus-meant.webp",
    series: 12,
    title: "Is That What Jesus Meant?",
    subtitle: "The Words and Context Behind Catholic Belief",
    author: "M. B. Reston",
    dateModified: "2026-11-29",
    affiliateUrl: "https://www.amazon.com/dp/B0HT81WDG7/ref=cm_sw_r_as_gl_api_gl_i_WY930C6HCAKV7RGKB64M?linkCode=ml1&tag=restlessfaith-20&linkId=5ae966bb5af50b15c3b2e1337543127c&gaOptInStatus=true",
    tagline: {"en":"Explore the words and biblical context behind Catholic beliefs about worship, authority, Mary, the sacraments, sacred images, and faith expressed in love.","es":"Explora las palabras y el contexto bíblico de las creencias católicas sobre el culto, la autoridad, María, los sacramentos, las imágenes sagradas y la fe expresada en el amor. (Solo en inglés.)"},
    url: amazon("B0HT81WDG7"),
    description: "What do familiar words in Scripture mean when we read them in context? Is That What Jesus Meant? explores the words and context behind Catholic belief.\n\nThrough twelve chapters, this pocket guide examines Scripture, worship, authority, Mary, the sacraments, sacred images, and faith expressed in love. It invites readers to look beyond isolated verses and consider the wider biblical context of Christian belief.\n\nBook 12 in the Restless Faith Pocket Guides series.",
    pattern: /is that what jesus meant|words and context behind catholic belief|biblical words in context|meaning of (biblical|scriptural) words|contexto de las palabras b[ií]blicas/,
  },
];

// Journals and practice books by Restless Faith Media — ours, but not part of
// the numbered Pocket Guide series.
export const JOURNALS = [
  {
    id: "five-minute-journal-marian",
    cover: "/covers/five-minute-journal-marian.jpg",
    title: "The Five-Minute Catholic Journal (Marian Edition)",
    subtitle: "90 Days of Prayer, Gratitude & Reflection",
    author: "Restless Faith Media",
    url: "https://link.amazon/B09QzlUKk",
    description: "Begin with a Scripture passage and a few quiet minutes. Write down three gifts, one person to pray for, and one way to follow Christ today. In the evening, look back with Jesus. Where did you notice grace? When did you find it hard to love?\n\nEvery seventh day, a Sunday reflection helps you prepare for Mass. On days 30, 60, and 90, revisit your entries and notice which prayers and people keep coming back to mind.\n\nThis 200-page pocket edition measures 4.25 × 6 inches and features Mary surrounded by lilies on a blue cover.",
    tagline: {
      en: "A pocket journal for women with a Marian cover, morning gratitude prompts, and an evening examen.",
      es: "Un diario de bolsillo con portada de la Virgen María, gratitud por la mañana y examen de conciencia por la noche. (Solo en inglés.)",
    },
    pattern: /\bmarian (?:edition|(?:prayer )?journal|cover)\b|\bdiario mariano\b/,
  },
  {
    id: "five-minute-journal-for-men",
    cover: "/covers/five-minute-journal-for-men.jpg",
    title: "The Five-Minute Catholic Journal for Men",
    subtitle: "90 Days of Prayer, Gratitude & Reflection",
    author: "Restless Faith Media",
    url: "https://link.amazon/B07jLHH65",
    description: "Who needs you to listen today? Is there someone you owe an apology? Bring your work, your friendships, and your family life into five minutes of prayer each morning and evening.\n\nBegin with reflections on St. Joseph, St. Benedict, and St. Augustine. Each morning, read the Scripture passage, give thanks, and choose one action. At night, look back on how you used your words and your time, ask for mercy, and decide what you can put right.\n\nThis 200-page pocket edition measures 4.25 × 6 inches. It includes weekly reflections to prepare for Mass and space to look back on days 30, 60, and 90.",
    tagline: {
      en: "A pocket journal for men with morning prayers and an evening examen on work, family, and friendship.",
      es: "Un diario de bolsillo para hombres con oraciones matutinas y un examen de conciencia sobre el trabajo, la familia y la amistad. (Solo en inglés.)",
    },
    pattern: /\b(?:five|5)[ -]minute (?:catholic )?journal for men\b|\bmen[’']s (?:five|5)[ -]minute (?:catholic )?journal\b/,
  },
  {
    "id": "leave-the-heavy-here",
    "cover": "/covers/leave-the-heavy-here.jpg",
    "title": "Leave the Heavy Here",
    "subtitle": "A 90-Day Christian Prayer Journal for Gratitude, Surrender, and Daily Peace",
    "author": "Restless Faith Media",
    "url": "https://www.amazon.com/dp/B0HRB2CK5B",
    "description": "You don’t have to carry it all into tomorrow.\n\nThe unfinished work. The unanswered question. The worry that follows you into the evening. Bring it into prayer.\n\nLeave the Heavy Here is a 90-day Christian prayer journal that invites you to begin each morning with God and end each evening by placing what remains unfinished in His care.\n\nSimple, repeating prompts give you a familiar place to return. In the morning, name what you are carrying, give thanks, ask for grace, and choose one faithful step. In the evening, reflect on the day, recognize kindness, seek forgiveness, and entrust tomorrow to God.\n\nInside you’ll find:\n\n• 90 undated morning-and-evening spreads\n• Short opening prayers and five guided prompts for each session\n• Space for gratitude, honest reflection, prayer intentions, and practical next steps\n• Completed examples to help you begin\n• Opening and closing prayers, plus reflections on what you want to carry forward\n\nThe spacious 7 × 10-inch format offers room to write, with 192 thoughtfully arranged pages. Because the entries are undated, you can begin whenever you’re ready and continue at your own pace.\n\nCreated by Restless Faith, a Catholic publisher, this journal welcomes Christians seeking a simple daily rhythm of prayer centered on Jesus Christ.\n\nYou do not need polished prayers or perfect days. Begin with what is true.\n\nBring what is heavy. Leave it with God.",
    "tagline": {
        "en": "Leave the Heavy Here is a 90-day Christian prayer journal that invites you to begin each morning with God and end each evening by placing what remains unfinished in His care.",
        "es": "Un diario cristiano de oración de 90 días para la mañana y la noche. (Solo en inglés.)"
    }
,
    pattern: /leave the heavy here/i,
  },
  {
    id: "built-on-rock",
    cover: "/covers/built-on-rock.jpg",
    title: "Built on Rock",
    subtitle: "A 90-Day Catholic Journal for Men, Husbands, and Fathers",
    url: amazon("B0HJMP5V7R"),
    description: "A strong life needs a true foundation.\n\nBuilt on Rock is a 90-day Catholic journal for men seeking greater faithfulness in prayer, marriage, fatherhood, work, self-discipline, brotherhood, and Christian mission.\n\nThrough Scripture, guided reflection, honest examination, practical action, and personal writing, this journal helps men bring the real responsibilities and struggles of everyday life before God.\n\nExplore 13 focused themes:\n\n• Identity in Christ\n• Prayer and discipline\n• Courage and fortitude\n• Marriage and self-gift\n• Fatherhood and leadership\n• Work, service, and integrity\n• Temptation and self-mastery\n• Anger, mercy, and repair\n• Suffering and perseverance\n• Brotherhood and accountability\n• Sacramental life\n• Discernment and mission\n• Building a faithful legacy\n\nEach day includes a Scripture passage, focused reflection, honest questions, a practical next step, and room for prayer and writing.\n\nYou do not need to have everything figured out. You only need the willingness to begin, remain faithful to the responsibilities before you, and keep building your life on Christ.",
    tagline: {
      en: "Built on Rock is a 90-day Catholic journal for men seeking greater faithfulness in prayer, marriage, fatherhood, work, self-discipline, brotherhood, and Christian mission.",
      es: "Noventa días de Escritura, preguntas honestas y un paso práctico al día — sobre la oración, el matrimonio, la paternidad, el trabajo, la tentación, la ira, la hermandad y construir una vida que se sostiene. (Solo en inglés.)",
    },
    pattern:
      /\b(as a|for|catholic|christian|being a|better) (man|men|husband|father|dad)\b|men'?s (group|ministry|prayer|journal|bible)|fatherhood|masculin|spiritual (father|leader|headship)|lead my family|self[- ]?(discipline|mastery|control)|lust|pornograph|\bporn\b|anger (issues|problem)|my temper|accountab|brotherhood|\b(como|para|ser|mejor) (un )?(buen |mejor )?(hombre|esposo|padre|pap[aá])\b|paternidad|masculinidad|autodisciplina|dominio propio|lujuria|pornograf|mi (ira|temperamento|enojo)|hermandad/,
  },
  {
    id: "five-minute-journal",
    cover: "/covers/five-minute-journal.jpg",
    title: "The Five-Minute Catholic Journal",
    subtitle: "90 Days of Prayer, Gratitude & Reflection",
    url: amazon("B0HJYS1NCF"),
    tagline: {
      en: "Five minutes in the morning, five in the evening. A Scripture focus, three things you're grateful for, one person to pray for, and a gentle nightly examen — for 90 days of learning to notice grace.",
      es: "Cinco minutos por la mañana, cinco por la noche. Una lectura de la Escritura, tres cosas por las que dar gracias, una persona por quien orar y un examen suave cada noche — 90 días para aprender a notar la gracia. (Solo en inglés.)",
    },
    pattern:
      /journal|gratitude|grateful|daily (prayer|examen|habit|routine)|prayer (habit|routine|life|journal)|how (do|can) i pray (more|every day|daily|consistently)|(start|build|keep) (a )?(prayer|daily) (habit|routine|practice)|examen|evening prayer|morning prayer|pray (more|consistently|every day)|lent|advent|retreat|notice (god|grace)|diario|gratitud|agradecid|h[aá]bito de oraci[oó]n|rutina de oraci[oó]n|orar (m[aá]s|todos los d[ií]as|cada d[ií]a)|cuaresma|adviento|retiro/,
  },
  {
    id: "restless-journal",
    cover: "/covers/restless-journal.jpg",
    title: "Restless",
    subtitle: "A 90-Day Catholic Journal for Questions, Doubt, and Deeper Faith",
    url: amazon("B0HJLFXF4P"),
    description: "Restless Faith Media creates thoughtfully designed Catholic resources for anyone who longs to grow closer to God—whether you are carrying honest questions, navigating uncertainty, seeking deeper faith, or simply ready to begin again. Each resource offers a welcoming space to bring your hopes, doubts, joys, and everyday struggles into prayer.\n\nThrough Scripture, guided reflection, personal writing, prayer, and practical next steps, these resources invite you to slow down, listen for God’s voice, and discover how faith can take root in ordinary life. Explore topics including prayer, the sacraments, vocation, family, moral decision-making, suffering, conversion, and Christian mission.\n\nYou do not need to have everything figured out, and you do not have to walk this journey alone. Begin where you are. Bring your real questions, open your heart to God’s presence, and take the next step toward a deeper, more hopeful relationship with Him.",
    tagline: {
      en: "Restless Faith Media creates thoughtfully designed Catholic resources for anyone who longs to grow closer to God—whether you are carrying honest questions, navigating uncertainty, seeking deeper faith, or simply ready to begin again. Each resource offers a welcoming space to bring your hopes, doubts, joys, and everyday struggles into prayer.",
      es: "El diario hecho para las mismas personas para quienes se hizo esta app. Noventa días de Escritura, reflexión honesta y pequeños pasos para quien lleva preguntas reales, convive con la duda o está listo para empezar de nuevo. (Solo en inglés.)",
    },
    // A catch-all, so it yields when the question is really about a specific
    // book (the Bible or the Catechism) that the recommended list handles.
    exclude: /\bbible\b|catechism|\bbiblia\b|catecismo/,
    pattern:
      /\bdoubt|doubting|losing my faith|lost my faith|crisis of faith|dry (spell|season)|spiritual(ly)? (dry|dryness|numb|stuck)|god (feels|seems|is) (so |really |very )?(far|distant|silent)|(don'?t|do not) feel god|is god (real|there|listening)|does god (exist|hear|care)|where (do|should) i (start|begin)|how (do|can) i (grow|get closer|draw closer|deepen)|closer to god|deeper faith|deepen my faith|grow in (my )?faith|(new|exploring|curious about) (catholic|christian|faith)|begin again|starting over|back to god|\bduda|dudando|perdiendo (mi|la) fe|perd[ií] (mi|la) fe|crisis de fe|sequedad|dios (se siente|est[aá]) (lejos|distante|en silencio)|no siento a dios|existe dios|dios (me )?escucha|por d[oó]nde (empiezo|empezar)|c[oó]mo (crezco|crecer|acercarme) (en la fe|a dios)|m[aá]s cerca de dios|fe m[aá]s profunda|profundizar (mi|en la) fe|empezar de nuevo|volver a dios/,
  },
];

// Faith-centered planners by Restless Faith Media, separate from journals.
export const PLANNERS = [
  {
    id: "ponder-and-keep-2027",
    cover: "/covers/ponder-and-keep-2027.jpg",
    title: "Ponder & Keep",
    subtitle: "2027 Catholic Liturgical Planner",
    author: "Restless Faith",
    authorType: "Organization",
    dateModified: "2026-11-21",
    url: amazon("B0HSKFFC9P"),
    description: "What will you carry home from Sunday Mass?\n\nA name to pray for. A line from the Gospel. A promise to visit someone this week. Ponder & Keep brings the Church year into your daily plans. Keep the Sunday Gospel beside your to-do list, mark a feast or a First Friday, and make a little room for the people God has placed in your care.\n\nCreated for Catholic women, this pocket-size planner follows the U.S. Catholic liturgical calendar from January through December 2027. Each weekly spread pairs seven dated days with a Prayer & Plans page: a Sunday Gospel reference, a prayer question, names to bring to Mass, three priorities, and space for prayer.\n\nInside you’ll find:\n\n• 12 two-page monthly calendars and 53 weekly spreads\n• Feast days, saints’ memorials, and liturgical colors\n• Monthly botanical illustrations, Scripture reflections, and prayer intentions\n• Rosary and Scripture trackers\n• First Friday reminders\n• Suggested start dates for nine Marian novenas\n• Pocket guides to the Rosary, Confession, and Lenten fasting\n\nThe 166-page paperback measures 4.25 × 6 inches, with a black-and-white interior and a deep navy floral cover featuring ivory lilies and Gulf Coast magnolias. Small enough to carry with you, it offers a place to keep your plans, prayers, and the people you love close at hand.",
    tagline: {
      en: "A pocket-size 2027 Catholic planner for women, with monthly calendars, weekly plans, Sunday Gospel reflections, feast days, and room for prayer.",
      es: "Una agenda católica de bolsillo para mujeres, con calendarios mensuales, planes semanales, el Evangelio dominical y espacio para la oración en 2027. (Solo en inglés.)",
    },
    pattern: /\bponder\s*(?:&|and)\s*keep\b/i,
  },
  {
    id: "liturgical-planner-2027",
    cover: "/covers/liturgical-planner-2027.webp",
    title: "Built on Rock: Catholic Liturgical Planner 2027",
    subtitle: "Prayer, Purpose & Daily Life",
    author: "Restless Faith Media",
    url: amazon("B0HQFVW7XX"),
    description: "Plan your week with the Catholic liturgical year in view. Built on Rock: 2027 Catholic Liturgical Planner brings Sunday Scripture, feast days, and prayer intentions onto the same pages you use for appointments, meals, and family life.\n\nEach week opens across two pages, Monday through Sunday, with a daily schedule from 6 AM to 10 PM. Before the week begins, look ahead to the readings for Sunday Mass and write down someone you want to pray for. As the days unfold, there’s space to plan meals, note what you’re grateful for, and keep track of your Rosary, Mass, and Confession.\n\nInside you’ll find 53 weekly spreads, 12 monthly calendars, monthly reflections, and pages for notes. The calendar follows U.S. Roman Catholic observances, with Sunday Ascension. A simple letter key identifies liturgical colors throughout the black-and-white interior.\n\nThis 180-page, 8.5 × 11-inch paperback is a companion to the Built on Rock journal from Restless Faith",
    tagline: {
      en: "Plan your week with the Catholic liturgical year in view. Built on Rock: 2027 Catholic Liturgical Planner brings Sunday Scripture, feast days, and prayer intentions onto the same pages you use for appointments, meals, and family life.",
      es: "Una agenda católica para unir la oración, el propósito y la vida cotidiana a lo largo de 2027. (Solo en inglés.)",
    },
    pattern: /\b(catholic planner|liturgical planner|liturgical calendar|catholic calendar|2027 planner|planner for 2027|yearly planner|annual planner|weekly planner|planning journal|plan my (day|week|year)|organize my (day|week|year)|planificador cat[oó]lico|agenda cat[oó]lica|calendario lit[uú]rgico|planificar mi (d[ií]a|semana|a[nñ]o))\b/,
  },
];

// Catholic family cookbooks by Restless Faith Media.
export const COOKBOOKS = [
  {
    id: "feast-fast-2027",
    cover: "/covers/feast-fast-2027.webp",
    title: "Feast & Fast",
    subtitle: "A 2027 Catholic Family Table",
    author: "Restless Faith Media",
    url: amazon("B0HQFQ852N"),
    description: "What’s for dinner on a feast day? What about a Friday in Lent?\n\nBake a ring of Three Kings bread for Epiphany, gather around a Sicilian-inspired meatless supper for St. Joseph’s Day, or set a pot of potato-leek soup on the stove for Good Friday. Feast & Fast brings the 2027 Catholic calendar into your kitchen with 156 recipes organized month by month.\n\nEach month opens with a one-page calendar showing the dates of selected feasts, family observances, and Fridays. Then come three complete menus, each with a main dish, a side, and a dessert, plus four meatless suppers. Plan a celebration for six, pick a new Friday favorite, or turn straight to the recipe index when you already know what you’re hungry for.\n\nInside you’ll find 36 three-course menus, 48 meatless Friday suppers, a plain-English guide to U.S. Catholic fasting and abstinence, and a pantry list for Fridays. From rosemary focaccia to shrimp and grits, these are meals to share around your own family table throughout the Church year.",
    tagline: {
      en: "What’s for dinner on a feast day? What about a Friday in Lent?",
      es: "Celebra el año católico en familia con 36 menús de tres platos y 48 cenas sin carne para los viernes. (Solo en inglés.)",
    },
    pattern: /\b(feast\s*(?:&|and)\s*fast|catholic cookbook|catholic recipes|catholic cooking|meatless friday|meatless supper|friday supper|friday abstinence|lenten recipes|lent recipes|fasting recipes|feast day recipes|recipes for feast days|2027 cookbook|catholic family table|recetas cat[oó]licas|comida cat[oó]lica|cena sin carne|viernes sin carne|recetas de cuaresma|recetas para fiestas religiosas)\b/,
  },
];

// Faith-centered puzzle and activity books published by Restless Faith Media.
export const PUZZLES = [
  {
    id: "search-the-word",
    cover: "/covers/search-the-word.webp",
    title: "Search the Word",
    subtitle: "52 Weeks of Scripture, Prayer & Word Searches",
    author: "Restless Faith Media",
    url: amazon("B0HPQ87VC9"),
    description: "Make room for Scripture, prayer, and a little quiet discovery.\n\nSearch the Word brings together 104 large-print word searches and 52 weeks of reflection in a yearlong journey through the Bible and Christian faith. Begin whenever you like and enjoy a simple weekly rhythm: read, reflect, search, and pray.\n\nEach week includes Scripture references, an original reflection, two word searches, a prayer, thoughtful questions, a practical next step, and space for personal notes.\n\nInside you’ll find:\n\n• 104 original word searches—two for every week of the year\n• Large, easy-to-read 18-point puzzle letters with generous spacing\n• Clear three-column word banks with 20 entries per puzzle\n• A gentler puzzle and a more challenging puzzle each week\n• 52 reflections and prayers\n• 104 reflection questions and 52 practical actions\n• A weekly progress tracker and space to write\n• Complete answer keys included\n\nExplore creation, the life of Jesus, prayer, mercy, the virtues, and the hope of eternal life. Rooted in the Catholic tradition, the book also explores Mary, the saints, and the sacraments, with Catechism references for deeper study.\n\nThe undated format lets you move at your own pace. Enjoy a few quiet minutes each day or settle into a longer weekly time of reflection.\n\nAn inviting companion for personal devotion—and a thoughtful gift for someone who enjoys faith-inspired puzzles.\n\nIncludes 244 pages in a spacious 8.5 × 11-inch format. Puzzle grids use large print; answer keys and supporting text use smaller type. Scripture passages are referenced rather than reproduced",
    tagline: {
      en: "Search the Word brings together 104 large-print word searches and 52 weeks of reflection in a yearlong journey through the Bible and Christian faith. Begin whenever you like and enjoy a simple weekly rhythm: read, reflect, search, and pray.",
      es: "Un recorrido de un año por la Biblia con 104 sopas de letras en letra grande sobre la Escritura, la oración y el descubrimiento. (Solo en inglés.)",
    },
    pattern: /\b(word search(es)?|word-search(es)?|search the word|bible word puzzle|sopa(s)? de letras|b[uú]squeda de palabras)\b/,
  },
  {
    id: "sign-of-the-cross-word",
    cover: "/covers/sign-of-crossword.webp",
    title: "The Sign of the Cross Word",
    subtitle: "Bible & Christian Crosswords",
    author: "Restless Faith Media",
    url: amazon("B0HPXRBWFK"),
    description: "Faith meets wordplay—one square at a time.\n\nThe Sign of the Crossword brings together 30 traditional crossword puzzles featuring the Bible, Christian history, and everyday knowledge. Scripture and saints share the page with geography, music, history, and familiar expressions.\n\nDesigned for adults who enjoy a satisfying crossword, each puzzle includes all its clues and its grid on the same page. There’s no flipping back and forth while you solve.\n\nInside you’ll find:\n\n• 30 fully interlocking 15 × 15 crossword puzzles\n• Bible and Christian themes mixed with general knowledge\n• Selected clues exploring Catholic saints and traditions\n• Clean, single-page puzzle layouts in an 8.5 × 11-inch format\n• Standard-size clue text and writing squares\n• Complete solutions at the back\n\nPick a puzzle, sharpen your pencil, and enjoy finding the word that fits.",
    tagline: {
      en: "The Sign of the Crossword brings together 30 traditional crossword puzzles featuring the Bible, Christian history, and everyday knowledge. Scripture and saints share the page with geography, music, history, and familiar expressions.",
      es: "30 crucigramas sobre la Biblia y el cristianismo para mentes curiosas, con todas las soluciones incluidas. (Solo en inglés.)",
    },
    pattern: /\b(crossword(s)?|cross-word(s)?|sign of the cross word|crucigrama(s)?|cruzada(s)? de palabras)\b/,
  },
];

// Books by other Catholic publishers that Restless recommends. Kept separate
// from BOOKS so the modal and card can be honest that these are not ours.
export const RECOMMENDED = [
  {
    id: "catechism-ascension",
    cover: "/covers/catechism-ascension.jpg",
    title: "Catechism of the Catholic Church",
    subtitle: "Ascension Edition — full text, color-coded study features",
    author: "USCCB · Ascension Press",
    url: amazon("1954881649"),
    tagline: {
      en: "The book Restless cites more than any other. This edition keeps the full official text and adds color-coding and reading guides, and it pairs with the Catechism in a Year podcast if you want a daily path through it.",
      es: "El libro que Restless cita más que ningún otro. Esta edición conserva el texto oficial completo y añade códigos de color y guías de lectura, y acompaña el pódcast Catechism in a Year si quieres recorrerlo día a día. (Solo en inglés.)",
    },
    pattern:
      /\b(the )?catechism\b.*(buy|get|read|own|copy|edition|which|where|recommend|start)|(buy|get|read|own|copy|edition|which|where|recommend|start).*\bcatechism\b|what is the catechism|catechism in a year|ccc \d|catecismo.*(comprar|leer|edici[oó]n|cu[aá]l|d[oó]nde|recomiend)|(comprar|leer|cu[aá]l|d[oó]nde).*catecismo|qu[eé] es el catecismo/,
  },
  {
    id: "ignatius-study-bible",
    cover: "/covers/ignatius-study-bible.jpg",
    title: "Ignatius Catholic Study Bible",
    subtitle: "Old and New Testaments (RSV-2CE)",
    author: "Scott Hahn & Curtis Mitch · Ignatius Press",
    url: amazon("1586176145"),
    tagline: {
      en: "The complete Catholic study Bible: a solid translation, thousands of footnotes, and references to the Catechism on nearly every page. If you're going to own one Bible, this is the one we'd hand you.",
      es: "La Biblia de estudio católica completa: una traducción sólida, miles de notas y referencias al Catecismo en casi cada página. Si vas a tener una sola Biblia, esta es la que te daríamos. (Solo en inglés.)",
    },
    pattern:
      /(which|what|good|best|recommend(ed)?)\s+(catholic\s+)?(bible|translation)|bible (should|do|can|would) i (buy|get|read|use)|study bible|catholic bible|bible translation|rsv|douay|nabre|new american bible|(how|where) (do|should|can) i (start|begin) (reading|with) the bible|read the bible for the first time|never read the bible|(qu[eé]|cu[aá]l) biblia|biblia (cat[oó]lica|de estudio)|traducci[oó]n de la biblia|(c[oó]mo|por d[oó]nde) (empiezo|empezar) a leer la biblia/,
  },
];

export const BOOKS_TEXT = {
  en: {
    label: "Books & Journals",
    title: "Books from Restless",
    guidesTitle: "Restless Faith Pocket Guides",
    guidesBody: "Ten short, plain-language books, each on one question that keeps people up at night.",
    intro:
      "Catholic journals, planners, cookbooks, puzzles, and short books from the makers of Restless. Tap any cover to see it on Amazon.",
    byline: "Original titles from Restless Faith Media",
    disclosure: "As an Amazon Associate, Restless Faith Media earns from qualifying purchases.",
    bookLabel: "Book",
    buy: "Get it on Amazon ↗",
    cardEyebrow: "GO DEEPER",
    cardIntro: "If this question is one you keep coming back to, there's a short Restless Faith Pocket Guide on it:",
    cardNote: "From the makers of Restless. As an Amazon Associate, Restless Faith Media earns from qualifying purchases, which helps keep Restless free.",
    cardMore: "Browse books & journals",
    recommendedEyebrow: "A BOOK WE RECOMMEND",
    recommendedIntro: "Not ours — but if this is the question you're asking, it's the book we'd point you to:",
    recommendedNote: "As an Amazon Associate, Restless Faith Media earns from qualifying purchases, which helps keep Restless free.",
    journalsTitle: "Journals",
    journalsBody: "Daily practice books from Restless Faith Media.",
    journalCardIntro: "If you're looking for a simple daily rhythm, we made one:",
    plannerCardIntro: "If you want to plan your days around prayer and purpose, we made a Catholic planner:",
    plannersTitle: "Catholic Planners",
    plannersBody: "Faith-centered planning for the liturgical year and everyday life.",
    cookbooksTitle: "Catholic Cookbooks",
    cookbooksBody: "Feast-day meals, family tables, and meatless Friday suppers.",
    puzzlesTitle: "Catholic Puzzles & Activities",
    puzzlesBody: "Word searches and crosswords for exploring Scripture and Christian faith.",
    audiobooksTitle: "Audiobooks",
    audiobooksBody: "The pocket guides, read aloud. Listen to a sample, then download the full audiobook to keep.",
    puzzleCardIntro: "For a hands-on way to explore Scripture and faith, try one of our puzzle books:",
    cookbookCardIntro: "For celebrating faith and family around the table, we made a Catholic cookbook:",
    year2027Title: "A year of faith at home",
    year2027Body: "Two ways to live the Catholic year: plan with purpose, then gather around the family table.",
    cookbookSpotlightTitle: "Feast & Fast: A 2027 Catholic Family Table",
    cookbookSpotlightBody: "36 three-course menus and 48 meatless Friday suppers for the Catholic year.",
    plannerSpotlightEyebrow: "FEATURED FOR 2027",
    plannerSpotlightTitle: "Plan 2027 with faith at the center",
    plannerSpotlightBody: "Bring prayer, purpose, and daily responsibilities together in one Catholic liturgical planner.",
    recommendedTitle: "Also recommended",
    recommendedBody: "A few books by other Catholic publishers that we reach for ourselves.",
  },
  es: {
    label: "Libros y diarios",
    title: "Libros de Restless",
    guidesTitle: "Guías de bolsillo de Restless Faith",
    guidesBody: "Diez libros breves y en lenguaje sencillo, cada uno sobre una pregunta que no deja dormir a la gente.",
    intro:
      "Diarios, agendas, libros de cocina, pasatiempos y guías breves de los creadores de Restless. Toca cualquier portada para verlo en Amazon.",
    byline: "Títulos originales de Restless Faith Media",
    disclosure: "Como Asociado de Amazon, Restless Faith Media recibe ingresos por las compras que cumplen los requisitos.",
    bookLabel: "Libro",
    buy: "Consíguelo en Amazon ↗",
    cardEyebrow: "PROFUNDIZA",
    cardIntro: "Si esta pregunta es una a la que siempre vuelves, hay una Guía de bolsillo de Restless Faith sobre ella:",
    cardNote: "De los creadores de Restless. Como Asociado de Amazon, Restless Faith Media recibe ingresos por las compras que cumplen los requisitos, lo que ayuda a mantener Restless gratuito.",
    cardMore: "Ver libros y diarios",
    recommendedEyebrow: "UN LIBRO QUE RECOMENDAMOS",
    recommendedIntro: "No es nuestro — pero si esta es la pregunta que te haces, es el libro al que te enviaríamos:",
    recommendedNote: "Como Asociado de Amazon, Restless Faith Media recibe ingresos por las compras que cumplen los requisitos, lo que ayuda a mantener Restless gratuito.",
    journalsTitle: "Diarios",
    journalsBody: "Libros de práctica diaria de Restless Faith Media.",
    journalCardIntro: "Si buscas un ritmo diario sencillo, hicimos uno:",
    plannerCardIntro: "Si deseas planificar tus días con oración y propósito, creamos una agenda católica:",
    plannersTitle: "Agendas católicas",
    plannersBody: "Organiza tu vida cotidiana teniendo presente el año litúrgico.",
    cookbooksTitle: "Libros de cocina católica",
    cookbooksBody: "Comidas festivas, mesas familiares y cenas sin carne los viernes.",
    puzzlesTitle: "Pasatiempos y actividades católicas",
    puzzlesBody: "Sopas de letras y crucigramas para descubrir la Escritura y la fe cristiana.",
    audiobooksTitle: "Audiolibros",
    audiobooksBody: "Las guías de bolsillo, leídas en voz alta. Escucha una muestra y descarga el audiolibro completo. (Solo en inglés.)",
    puzzleCardIntro: "Para explorar la Escritura y la fe de forma práctica, prueba uno de nuestros libros de pasatiempos:",
    cookbookCardIntro: "Para celebrar la fe y la vida familiar alrededor de la mesa, creamos un libro de cocina católica:",
    year2027Title: "Un año de fe en casa",
    year2027Body: "Dos formas de vivir el año católico: planificar con propósito y compartir la mesa en familia.",
    cookbookSpotlightTitle: "Feast & Fast: A 2027 Catholic Family Table",
    cookbookSpotlightBody: "36 menús de tres platos y 48 cenas sin carne para los viernes del año católico.",
    plannerSpotlightEyebrow: "DESTACADO PARA 2027",
    plannerSpotlightTitle: "Planifica 2027 con la fe en el centro",
    plannerSpotlightBody: "Une la oración, el propósito y la vida cotidiana en una agenda litúrgica católica.",
    recommendedTitle: "También recomendamos",
    recommendedBody: "Algunos libros de otras editoriales católicas que nosotros mismos usamos.",
  },
};

// Books are currently English-only on Amazon; the note is shown in Spanish
// only to be honest about what the reader will get.
export const BOOKS_LANGUAGE_NOTE = {
  en: "",
  es: "Por ahora los libros están disponibles solo en inglés.",
};

export function bookUrl(book) {
  if (book.affiliateUrl) return book.affiliateUrl;
  // Amazon share links already encode their destination. Keep the exact URL.
  if (book.url.startsWith("https://link.amazon/")) return book.url;
  if (!AMAZON_TAG) return book.url;
  const sep = book.url.includes("?") ? "&" : "?";
  return `${book.url}${sep}tag=${encodeURIComponent(AMAZON_TAG)}`;
}

// Next-step kinds under which a book pitch would be tone-deaf. Someone in
// crisis or grieving should never see a product card under their answer.
const SUPPRESSED_KINDS = new Set(["crisis", "hurting"]);

export function matchBook(question, nextStepKind) {
  if (SUPPRESSED_KINDS.has(nextStepKind)) return null;
  const text = String(question || "").toLowerCase();
  const own = BOOKS.find((book) => book.pattern.test(text));
  if (own) return { ...own, recommended: false };
  const puzzle = PUZZLES.find((book) => book.pattern.test(text));
  if (puzzle) return { ...puzzle, recommended: false };
  const cookbook = COOKBOOKS.find((book) => book.pattern.test(text));
  if (cookbook) return { ...cookbook, recommended: false };
  const planner = PLANNERS.find((book) => book.pattern.test(text));
  if (planner) return { ...planner, recommended: false };
  const journal = JOURNALS.find(
    (book) => book.pattern.test(text) && !(book.exclude && book.exclude.test(text)),
  );
  if (journal) return { ...journal, recommended: false };
  const rec = RECOMMENDED.find((book) => book.pattern.test(text));
  return rec ? { ...rec, recommended: true } : null;
}

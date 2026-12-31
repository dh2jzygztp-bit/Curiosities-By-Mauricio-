# How Picking A Scab Glued You To Your Bed 😨 (Short en 3D, con Blender)

**Estado (31 dic 2026): guion escrito; falta la voz del usuario.** Segundo de los cinco Shorts en 3D con contorno, el mismo estilo de `../haircut-ears/`.

**Duración: 46 segundos, pedido del usuario** ("lo quiero de 46 segundos"): 150 palabras a la velocidad de voz del corte de pelo (177 palabras = 54,1 s).

**Por qué este tema** (medido el 31 dic): arrancarse una costra es el mejor que hemos medido (14 de 32 pasaron de 10.000). Y la misma semana pegan los videos de algo pegado a la herida: "Why Your Bandage Won't Come Off" 770.000, "Bandage stuck to your child's cut?" 753.000 y "Did your mom rip your bandage off?" 226.000. Ninguno une las dos cosas ni lo cuenta con la cama.

**La historia en una frase:** te arrancas la costra en la cama, tu sangre pasa la noche fabricando pegamento, amaneces con la sábana pegada a la rodilla… y por la noche vuelve a picarte.

**Cambio respecto a la opción que vio el usuario:** le ofrecí salir volando como un globo que se desinfla. Eso no pasa de verdad y la primera pregunta se quedaba sin respuesta. Amanecer pegado a la sábana sí pasa, le pasa a "tú" y el final causa el principio.

## Guion para ElevenLabs

En `narration.txt`. Se comprueba con:

```bash
cd Mauricio-New-Plantels && python3 tools/script.py ../scab-glue/narration.txt --story 21 --seconds 46
```

## Las reglas

| Regla | Cómo la cumple |
|---|---|
| 1. El fotograma 0 ya es el desastre | Estás sentado en la cama tirando de la sábana con las dos manos; la sábana no se suelta y la piel de la rodilla se estira como un chicle |
| 2. La primera frase habla de ti y te pasa algo | "You picked your scab... and now you're glued to your bed." |
| 3. Un plano por frase, sin pregunta final | 28 frases cortas; acaba en bucle |
| 4. El tema | Arrancarse una costra: lo hace casi todo el mundo |
| 5. La cadena de preguntas | Nueve (`questions.txt`); la de la picazón se abre en la segunda frase y se responde en la penúltima |
| El inicio más simple | Una persona, un tirón, una cama y una pared lisa |

**El bucle:** te saltas la vaselina porque llegas tarde → vuelve la costra → vuelve a picar → levantas una esquina → "You picked your scab... and now you're glued to your bed."

## Borrador de los planos (28 frases, estilo tranquilo: una acción por plano)

| Frase | Qué pasa en pantalla |
|---|---|
| You picked your scab... / and now you're glued to your bed. | Tiras de la sábana y la rodilla se estira; en "bed" se te escapa, ¡plas!, y te tumba de espaldas |
| Last night, your knee itched. | De noche; la costra (un personaje con cara, duro y gruñón) te da golpecitos en la rodilla |
| So you lifted one corner. | La uña levanta la esquina; la costra abre un ojo |
| Just one. | Nos miras con el dedo en alto, muy serio |
| It all came off. | La costra sale volando con cara de susto |
| It bled a little. | Una gota se asoma por el hueco |
| You fell asleep. | Roncas |
| Your blood didn't. | La gota abre los ojos y se pone un casco |
| It stayed up all night, making glue to plug the hole. | Turno de noche dentro de la rodilla: las gotas remueven un caldero de pegamento |
| Real glue. | El bote de pegamento, enorme |
| Surgeons use the same stuff in face-lifts. | Un cirujano le estira la cara a una señora y la deja pegada |
| Yours is holding a bed sheet. | El pegamento abraza la rodilla con un brazo y la sábana con el otro |
| And you're late. | El despertador salta delante de tu cara |
| So you grab it, and pull... | Las dos manos, el tirón, la piel que se estira |
| Stop! | Todo se congela; una voz sale de la rodilla |
| Something else is stuck in there. | La cámara entra por debajo de la sábana |
| While you snored, new skin was tiptoeing across the hole. | Las células nuevas, rosadas, cruzan de puntillas en calcetines |
| Now it's glued to the sheet, too. | Las mismas, colgando de la sábana por las manos |
| Rip it, and you start over. | La sábana sube con todas ellas; el hueco se queda vacío |
| So soak it. | La rodilla entra en un cubo de agua |
| Warm water softens the glue... and you're free. | El pegamento se relaja como en un jacuzzi y suelta la sábana |
| Now grease it with petroleum jelly. | Un pegote brillante y una venda por encima |
| Skin heals faster without a crust. | Carrera: las células rosadas patinan sobre la vaselina; las otras chocan con la costra |
| But you're late. | El despertador otra vez |
| You skip that part. | Sales corriendo y el bote se queda en la mesa |
| Tonight, the crust is back... and it itches. | La costra se asoma y te saluda |
| That's your skin healing. | Debajo, las células rosadas le hacen cosquillas a la rodilla |
| So you lift... just one corner... | El dedo se acerca; corte al fotograma 0 |

Poca sangre y de dibujos: gotas redondas con cara, nada de herida realista.

## Lo que cuentan los demás, y qué hacemos nosotros

Leídos títulos y descripciones de unos 60 videos (las voces no se oyen desde aquí).

| Idea | En el nuestro |
|---|---|
| La costra es un techo o una tapa, la red de hilos, las plaquetas | Fuera: aquí es pegamento |
| La piel nueva se arrastra desde los bordes | Cruza de puntillas mientras roncas, y acaba pegada a la sábana |
| Tejer la piel como un hilo; el edificio en obras | Fuera |
| Lavar, vaselina y venda | Una sola frase, y te la saltas: por eso vuelve la costra |
| El pegamento de la sangre en los estiramientos de cara | No lo dice ninguno |

**Comprobación (31 dic):** ni una frase de 5 palabras seguidas en común; de 4, solo "you picked your scab", que es el tema.

## Los datos y sus fuentes

Leídos en los extractos del buscador, no en las páginas completas.

| Dato | Fuente |
|---|---|
| La sangre fabrica un pegamento de verdad (fibrina) | [Cleveland Clinic](https://my.clevelandclinic.org/health/body/scab), [Mental Floss](https://www.mentalfloss.com/article/58673/what-are-scabs-made) |
| Los cirujanos usan lo mismo en los estiramientos de cara | Ficha de ARTISS, pegamento de fibrina hecho con plasma humano, aprobado para pegar injertos de piel y los colgajos de un estiramiento facial: [FDA](https://www.fda.gov/media/71723/download), [Drugs.com](https://drugs.com/newdrugs/baxter-announces-fda-approval-artiss-fibrin-sealant-face-lift-facial-rhytidectomy-procedures-2854.html) |
| La piel nueva avanza sobre el hueco desde los bordes | [Winter, 1962](https://www.doi.org/10.1038/193293A0) |
| Si arrancas lo que se pegó, te llevas la piel nueva | [Cleveland Clinic](https://my.clevelandclinic.org/health/body/scab), [Atraumatic dressings](https://www.hmpgloballearningnetwork.com/site/wmp/content/atraumatic-dressings) |
| El agua tibia lo ablanda y se suelta | [Alberta Health](https://myhealth.alberta.ca/Health/pages/conditions.aspx?hwid=tp22233spec), [Livestrong](https://www.livestrong.com/article/181535-how-to-remove-gauze-that-sticks-to-wounds/) |
| Con vaselina no se forma costra, y sin costra cura antes | [Academia Americana de Dermatología](https://www.aad.org/public/everyday-care/injured-skin/burns/wound-care-minimize-scars), [Winter, 1962](https://www.doi.org/10.1038/193293A0) |
| La picazón es parte de la curación | [Cleveland Clinic](https://my.clevelandclinic.org/health/body/scab) |

**Cuidado al dibujar y al hablar:** "softens", no "dissolves" (el agua no disuelve la fibrina). La piel nueva también sale de los folículos del pelo; por eso no decimos "only from the edges".

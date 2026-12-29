# David contra los colosos

Juego de acción y plataformas en 2D. David mide 2 metros; los colosos, cientos. Trepa por su cuerpo, rompe sus sellos y derríbalos. Continúa a [David contra Goliat](https://arigatodon.github.io/david-contra-goliat/).

Se juega en https://arigatodon.github.io/david-contra-los-colosos/. En local basta con abrir `index.html` (teclado y ratón, o controles táctiles en el celular).

## Colosos

Al principio solo está Goliat. Cada coloso aparece al vencer al anterior, y los ya descubiertos se pueden repetir desde la portada.

| N.º | Coloso | Estado | Idea central |
|---|---|---|---|
| 1 | Goliat | Listo | Trepar a un gigante que pelea de pie |
| 2 | Quetzalcóatl | Listo | Correr por el lomo de una serpiente de 360 m que vuela |
| 3 | Ofanim | Listo | Ruedas dentro de ruedas llenas de ojos, cada una con su propia gravedad: se camina cabeza abajo, se salta de una a otra y se atraviesan |
| 4 | Kraken | Listo | Un barco que se mece en la tormenta: se trepan los tentáculos, el barco se parte en dos, se escala la cabeza hasta los ojos y se le arponea la boca con la ballesta |
| 5 | Talos | Listo | Autómata de bronce de Creta. Se le arranca el clavo del talón, se entra por la herida y se sube por dentro entre engranajes mientras el icor hirviendo persigue a David, hasta el corazón |
| 6 | El Devorador de Mundos | Listo | Misión final, con los cinco colosos como aliados |

### Misión final: el Devorador de Mundos

Una boca del tamaño del cielo que se traga montañas, mar y estrellas. David no puede solo: los colosos vencidos regresan a pelear a su lado.

1. **El último suelo.** Goliat baja la mano (E), sube a David y lo lanza contra los ojos de la corona. Si David cae a su alcance, lo atrapa en el aire.
2. **El cielo roto.** David monta a Quetzalcóatl, la dirige y dispara desde su lomo. Espacio embiste.
3. **Dentro de la boca.** Los colosos se lo pasan de mano en mano (hay que soltarse cuando el aro se cierra) y Talos lo lanza al interior: tres venas, la coraza del corazón y una sola piedra a plena carga.

Con la barra de aliados llena, F llama a un coloso: Goliat golpea, el Ofanim quema con la mirada, el Kraken sujeta las mandíbulas y Talos, o los cinco juntos, atraviesan las paredes.

## Desarrollo

JavaScript y Canvas 2D, sin dependencias ni compilación. Cada coloso es un objeto con la misma interfaz (`js/gigante.js` es Goliat y la base; `js/quetzal.js`, `js/ofanim.js`, `js/kraken.js`, `js/talos.js` y `js/devorador.js` heredan de él) y trae su `nivel`: plataformas, comida, catapultas y colores. Para añadir uno se agrega a la lista `COLOSOS`.

Los sprites se modelan y renderizan con Blender: `herramientas/generar.sh` con `quetzal`, `ofanim`, `kraken`, `talos` o `devorador` rehace solo los de ese coloso; sin argumentos, todos.

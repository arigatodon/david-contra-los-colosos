#!/usr/bin/env bash
# Regenera los sprites prerenderizados en ../img (PNG) y los empaqueta a WebP. Una sola cola: Cycles ya usa varios hilos.
# Tarda bastante sin GPU; para borradores: ESC=.4 ./generar.sh
cd "$(dirname "$0")" || exit 1
L="${LOGS:-/tmp}/render_colosos.log"; B="nice -n 5 blender -b -t ${HILOS:-7} --python"; : > "$L"
P="${1:-todo}"
[[ $P =~ todo|david ]] && $B david3d.py -- quieto{0..3} correr{0..7} saltar caer planear rodar preso trepar{0..3} brazo{0..2} >> "$L" 2>&1
[[ $P =~ todo|goliat ]] && $B goliat3d.py -- cabeza torso pelvis brazo antebrazo muslo espinilla pie mano puno garrote cabezaRugido cabezaCerrada >> "$L" 2>&1
[[ $P =~ todo|quetzal ]] && $B quetzal3d.py -- cuerpo collar cola cabeza cabezaAbierta pluma templo >> "$L" 2>&1
[[ $P =~ todo|ofanim ]] && $B ofanim3d.py -- rueda1 rueda2 rueda3 ojo ojoCerrado centro iris ala >> "$L" 2>&1
[[ $P =~ todo|kraken ]] && $B kraken3d.py -- anillo punta cabeza cabezaAbierta barco mastil ballesta arpon >> "$L" 2>&1
[[ $P =~ todo|talos ]] && $B talos3d.py -- cabeza cabezaRugido cabezaCerrada torso pelvis brazo antebrazo muslo espinilla pie mano puno engranaje corazon placa pared >> "$L" 2>&1
[[ $P =~ todo|devorador ]] && $B devorador3d.py -- petalo nucleo corona garganta >> "$L" 2>&1
[[ $P =~ todo|util ]] && $B utileria3d.py -- cuerda viga tabla lanza piedra columna roca guijarro flecha pan cuervo{0..3} escudo sello catapulta palanca lejos medio cerca suelo >> "$L" 2>&1
grep -E "Error|Traceback" "$L"
python3 empaquetar.py

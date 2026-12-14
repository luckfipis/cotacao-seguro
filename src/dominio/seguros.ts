import { carro } from './carro'
import { casa } from './casa'
import { saude } from './saude'
import type { Seguro } from './seguro'

/** Para criar um seguro novo, basta escrever o arquivo dele e colocar aqui. */
export const SEGUROS: Seguro[] = [casa, carro, saude]

import { Parte } from './Parte'

/** O carro na chuva, atrás de outro: cada pedaço é uma proteção. */
export function CenaCarro() {
  return (
    <>
      <Parte
        id="enchente"
        nome="Enchente"
        x={157}
        y={168}
        base={
          <>
            <path d="M140 200a40 40 0 0 1 2-80 60 60 0 0 1 112-18 46 46 0 0 1 70 34 33 33 0 0 1-6 64z" />
            {[150, 190, 230, 270, 310].map((x, i) => (
              <path key={x} d={`M${x} ${216 + (i % 2) * 10}h5l-9 26h-5z`} />
            ))}
          </>
        }
      />

      {/* Teto, colunas e traseira não são proteção nenhuma. */}
      <path className="neutro" d="M96 352 140 262h108l58 90z" />
      <path className="neutro" d="M50 368q0-18 18-18h54v92H50z" />

      <Parte
        id="vidros"
        nome="Vidros"
        x={203}
        y={332}
        base={
          <>
            <path d="M116 342l32-68h42v68z" />
            <path d="M198 274h44l44 68h-88z" />
          </>
        }
      />
      <Parte
        id="roubo"
        nome="Roubo"
        x={131}
        y={380}
        base={<path d="M120 350h94v92h-94z" />}
      >
        <rect x="186" y="392" width="20" height="6" rx="3" />
      </Parte>
      <Parte
        id="batida"
        nome="Batida"
        x={229}
        y={380}
        base={<path d="M218 350h74q44 6 48 44v48H218z" />}
      >
        <rect x="322" y="388" width="18" height="16" rx="4" />
      </Parte>
      <circle className="sombra" cx="96" cy="442" r="34" />
      <circle className="neutro-claro" cx="96" cy="442" r="14" />
      <circle className="sombra" cx="286" cy="442" r="34" />
      <circle className="neutro-claro" cx="286" cy="442" r="14" />

      <path className="neutro" d="M384 374l24-54h58l32 54z" />
      <Parte
        id="terceiros"
        nome="Outro carro"
        x={374}
        y={400}
        base={<path d="M362 386q0-14 14-14h122q22 6 24 28v48H362z" />}
      >
        <rect x="362" y="408" width="10" height="16" />
      </Parte>
      <circle className="sombra" cx="402" cy="450" r="26" />
      <circle className="neutro-claro" cx="402" cy="450" r="10" />
      <circle className="sombra" cx="486" cy="450" r="26" />
      <circle className="neutro-claro" cx="486" cy="450" r="10" />
    </>
  )
}

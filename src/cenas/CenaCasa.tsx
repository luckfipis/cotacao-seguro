import { Parte } from './Parte'

/** A casa cortada ao meio: cada cômodo é uma proteção. */
export function CenaCasa({ apartamento }: { apartamento: boolean }) {
  return (
    <>
      {apartamento ? (
        <>
          <rect className="neutro" x="62" y="62" width="356" height="140" />
          {[90, 170, 250, 330].map((x) => (
            <rect key={x} className="neutro-claro" x={x} y="112" width="52" height="56" />
          ))}
        </>
      ) : (
        <>
          <rect className="neutro" x="318" y="84" width="34" height="80" />
          <path className="neutro" d="M40 202 240 76l200 126z" />
        </>
      )}
      <rect className="sombra" x="62" y="194" width="356" height="282" />

      <Parte
        id="vidros"
        nome="Vidros"
        x={81}
        y={224}
        base={<rect x="70" y="202" width="166" height="130" />}
      >
        <rect x="136" y="222" width="84" height="64" />
        <path className="vazado" d="M141 227h34v54h-34zM181 227h34v54h-34z" />
        <path d="M82 300h46a6 6 0 0 1 6 6v26H76v-26a6 6 0 0 1 6-6z" />
      </Parte>
      <Parte
        id="agua"
        nome="Vazamento"
        x={255}
        y={224}
        base={<rect x="244" y="202" width="166" height="130" />}
      >
        <path d="M390 202h8v66h-40v-8h32z" />
        <path d="M346 268h24l6 10h-36z" />
        <path d="M318 300h86v14a14 14 0 0 1-14 14h-58a14 14 0 0 1-14-14z" />
        <path d="M256 292h34v8h-12v32h-10v-32h-12z" />
      </Parte>
      <Parte
        id="roubo"
        nome="Roubo"
        x={81}
        y={362}
        base={<rect x="70" y="340" width="126" height="128" />}
      >
        <rect x="80" y="388" width="42" height="80" />
        <circle className="vazado" cx="114" cy="430" r="3.5" />
        <rect x="134" y="398" width="54" height="34" />
        <path d="M132 446h58v22h-58z" />
      </Parte>
      <Parte
        id="incendio"
        nome="Incêndio"
        x={215}
        y={362}
        base={<rect x="204" y="340" width="98" height="128" />}
      >
        <path d="M226 372h54l8 18h-70z" />
        <rect x="222" y="418" width="62" height="50" />
        <rect className="vazado" x="231" y="432" width="44" height="26" />
        <path d="M238 406h30v12h-30z" />
      </Parte>
      <Parte
        id="eletricos"
        nome="Elétricos"
        x={321}
        y={362}
        base={<rect x="310" y="340" width="100" height="128" />}
      >
        <rect x="342" y="378" width="50" height="90" />
        <path className="vazado" d="M342 406h50v3h-50zM348 386h4v12h-4zM348 416h4v20h-4z" />
        <rect x="320" y="424" width="12" height="16" />
      </Parte>
    </>
  )
}

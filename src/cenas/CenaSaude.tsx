import { Parte } from './Parte'

/** A pessoa: cada parte do corpo lembra um tipo de atendimento. */
export function CenaSaude() {
  return (
    <>
      <path className="neutro" d="M224 160h32v22h-32z" />
      <rect className="neutro" x="148" y="180" width="34" height="146" rx="17" />

      <Parte
        id="dentista"
        nome="Dentista"
        x={300}
        y={134}
        fora
        base={<circle cx="240" cy="124" r="46" />}
      >
        <path d="M216 134h48a24 24 0 0 1-48 0z" />
        <path className="vazado" d="M222 134h36v7h-36z" />
        <circle cx="223" cy="112" r="5" />
        <circle cx="257" cy="112" r="5" />
      </Parte>
      <Parte
        id="consultas"
        nome="Consultas"
        x={203}
        y={206}
        base={<path d="M206 180h68a18 18 0 0 1 18 18v66H188v-66a18 18 0 0 1 18-18z" />}
      >
        <path d="M240 254l-18-17a11 11 0 0 1 18-12 11 11 0 0 1 18 12z" />
      </Parte>
      <Parte
        id="exames"
        nome="Exames"
        x={212}
        y={294}
        base={<path d="M188 270h104v70H188z" />}
      >
        <path d="M198 318h24l6-12 9 22 8-16 4 6h33v5h-37l-1-2-8 15-9-22-2 9h-27z" />
      </Parte>
      <Parte
        id="urgencia"
        nome="Urgência"
        x={346}
        y={262}
        fora
        base={<rect x="298" y="180" width="34" height="146" rx="17" />}
      >
        <path d="M296 226h38v12h-38zM296 244h38v12h-38zM296 262h38v12h-38z" />
      </Parte>
      <Parte
        id="internacao"
        nome="Internação"
        x={306}
        y={416}
        fora
        base={<path d="M188 346h104v130h-46v-92h-12v92h-46z" />}
      >
        <path d="M244 404h50v12h-50zM244 422h50v12h-50z" />
      </Parte>
    </>
  )
}

import { useId } from "react";

export interface ValleyFallbackProps {
  mood: "day" | "dusk";
}

export default function ValleyFallback({ mood }: ValleyFallbackProps) {
  const safeId = useId().replaceAll(":", "");
  const dusk = mood === "dusk";
  const id = (name: string) => `${safeId}-${name}`;

  return (
    <svg
      aria-hidden="true"
      className={`valley-fallback valley-fallback--${mood}`}
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 1000 700"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={id("sky")} x2="0" y2="1">
          <stop stopColor={dusk ? "#7785b7" : "#93b9db"} />
          <stop offset=".62" stopColor={dusk ? "#d5bdd0" : "#dce8ed"} />
          <stop offset="1" stopColor={dusk ? "#ead6d1" : "#eef0e8"} />
        </linearGradient>
        <linearGradient id={id("water")} x1="0" x2="1" y2="0">
          <stop stopColor="#78d9d5" />
          <stop offset=".48" stopColor="#d6ffff" />
          <stop offset="1" stopColor="#55c6cc" />
        </linearGradient>
        <linearGradient id={id("rock")} x1="0" x2=".85" y2="1">
          <stop stopColor={dusk ? "#30354b" : "#39465c"} />
          <stop offset=".48" stopColor={dusk ? "#20283c" : "#26334a"} />
          <stop offset="1" stopColor="#151e32" />
        </linearGradient>
        <linearGradient id={id("pool")} y2="1">
          <stop stopColor="#51c2c7" />
          <stop offset="1" stopColor="#236c84" />
        </linearGradient>
        <radialGradient id={id("glow")}>
          <stop stopColor={dusk ? "#f3c4b3" : "#fff5d4"} stopOpacity=".75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path fill={`url(#${id("sky")})`} d="M0 0h1000v700H0z" />
      <ellipse
        cx="510"
        cy="242"
        fill={`url(#${id("glow")})`}
        rx="340"
        ry="235"
      />

      {/* Far ridges hold the opening toward the falls. */}
      <path
        d="m0 348 105-99 70 39 106-117 82 84 74-66 91 79 104-112 86 91 79-57 110 103v177H0z"
        fill={dusk ? "#73809a" : "#9aaab1"}
        opacity=".58"
      />
      <path
        d="m0 386 126-84 84 48 121-103 93 81 90-57 96 74 104-103 96 82 94-49 96 81v143H0z"
        fill={dusk ? "#56667e" : "#7d909c"}
        opacity=".7"
      />

      {/* Pale cloud banks break the sky without hiding the central opening. */}
      <g fill={dusk ? "#e9d4dd" : "#f5f5ee"} opacity=".48">
        <path d="M0 198c64-24 110-4 151 12 37-38 103-31 126 7 34-6 65 9 77 30H0zm660 4c56-39 123-24 147 12 41-22 106-8 122 28h71v39H650z" />
        <path
          d="M0 284c55-17 97-8 127 9 26-24 74-21 97 6 23-7 49 4 58 19H0zm778-5c38-32 88-22 109 1 39-18 79-4 93 19h20v29H748z"
          opacity=".55"
        />
      </g>

      {/* Waterfall basin and long, bright ribbons. */}
      <path
        d="M332 316c48-25 89-19 137-6 47-18 111-16 159 7l21 144H349z"
        fill="#718a94"
        opacity=".68"
      />
      <path
        d="M405 296c39-7 85-7 127 0 8 49 7 112 23 168 17 62 55 100 104 126H340c48-35 82-78 92-135 10-56 5-111-27-159z"
        fill={`url(#${id("water")})`}
      />
      <path
        d="M447 299c-7 78 3 130-8 190-8 45-31 73-56 99 41-19 68-49 80-93 15-54 3-132 8-196z"
        fill="#fff"
        opacity=".81"
      />
      <path
        d="M509 299c8 65-3 120 16 180 14 46 49 81 81 107-25-35-39-65-47-107-10-53-3-115-9-180z"
        fill="#f3ffff"
        opacity=".7"
      />
      <path
        d="M546 302c14 62 3 118 19 164 12 34 34 58 63 79-22-31-28-61-30-94-3-53 7-101-4-145z"
        fill="#73d5d5"
        opacity=".58"
      />
      <path
        d="M381 468c34 8 78 9 112 0 42-11 70-6 100 2"
        fill="none"
        stroke="#fff"
        strokeLinecap="round"
        strokeOpacity=".58"
        strokeWidth="7"
      />

      {/* Monumental carved guardians: original abstract stone profiles. */}
      <path
        d="M0 0h248l20 56-26 37 23 46-22 40 28 44-22 49 18 52-28 49 15 54-30 43 7 60-30 57 9 54-34 45H0z"
        fill={`url(#${id("rock")})`}
      />
      <path
        d="m0 0 131 0 19 76-34 38 56 27-52 31 49 38-53 21 44 40-59 24 40 34-71 19 29 35-63 29 31 34-67 17z"
        fill="#4b566a"
        opacity=".72"
      />
      <path
        d="M1000 0H752l-20 56 26 37-23 46 22 40-28 44 22 49-18 52 28 49-15 54 30 43-7 60 30 57-9 54 34 45h176z"
        fill={`url(#${id("rock")})`}
      />
      <path
        d="m1000 0-131 0-19 76 34 38-56 27 52 31-49 38 53 21-44 40 59 24-40 34 71 19-29 35 63 29-31 34 67 17z"
        fill="#4b566a"
        opacity=".72"
      />

      {/* Faceted brow, nose and cheek planes read as weathered carved faces. */}
      <g
        fill="none"
        stroke="#111a2e"
        strokeLinejoin="round"
        strokeOpacity=".74"
        strokeWidth="8"
      >
        <path d="m70 168 76-28 73 20-49 25-52-4-48 22m9 11 43 15 49-5m-119 42 61 12 67-15m-97 30 47 14 50-9m-45 36 36 4m647-161 76-28 73 20-49 25-52-4-48 22m9 11 43 15 49-5m-119 42 61 12 67-15m-97 30 47 14 50-9m-45 36 36 4" />
      </g>
      <path
        d="m91 182 48-14 36 11-38 8zM825 179l48-14 36 11-38 8z"
        fill="#a4b2b8"
        opacity=".68"
      />
      <path
        d="m119 247 67 6-29 12zm762 0-67 6 29 12z"
        fill="#121b2e"
        opacity=".8"
      />
      <path
        d="m86 100 117 19m594-19-117 19"
        fill="none"
        stroke="#131c30"
        strokeWidth="14"
      />
      <path
        d="M44 416 202 390m-155 71 172-30m-166 79 158-28m745-66-158-26m155 71-172-30m166 79-158-28"
        fill="none"
        stroke="#768193"
        strokeOpacity=".35"
        strokeWidth="5"
      />

      {/* Falls mist softens the impact at the base. */}
      <g fill="#effdff" opacity=".42">
        <ellipse cx="402" cy="499" rx="126" ry="26" />
        <ellipse cx="587" cy="508" rx="158" ry="32" />
        <ellipse cx="493" cy="536" rx="244" ry="40" />
        <ellipse cx="278" cy="466" rx="104" ry="20" />
        <ellipse cx="724" cy="470" rx="107" ry="22" />
      </g>

      {/* Foreground pool, concentric ripples and dark framing ledges. */}
      <path
        d="M0 558c122-31 232-18 334 12 109 32 194 33 315-1 110-31 219-40 351-9v140H0z"
        fill={`url(#${id("pool")})`}
      />
      <g fill="none" stroke="#d9ffff" strokeOpacity=".55">
        <ellipse cx="500" cy="602" rx="253" ry="27" strokeWidth="3" />
        <ellipse cx="500" cy="615" rx="183" ry="18" strokeWidth="2" />
        <ellipse cx="500" cy="626" rx="112" ry="10" strokeWidth="2" />
        <path
          d="M300 574q95 26 200 8t201-8m-349 54q74-13 124 2m120-1q60-15 118 1"
          strokeWidth="2"
        />
      </g>
      <path
        d="M0 603 108 566l108 21 74 66-36 47H0zm1000 0-108-37-108 21-74 66 36 47h254z"
        fill="#172338"
      />
      <path
        d="m0 594 133-33 67 18m800 15-133-33-67 18"
        fill="none"
        stroke="#8993a3"
        strokeOpacity=".48"
        strokeWidth="6"
      />
      <path
        d="M0 675q152-34 292 1 178 43 346 1 189-46 362 3v20H0z"
        fill="#111b30"
        opacity=".58"
      />
    </svg>
  );
}

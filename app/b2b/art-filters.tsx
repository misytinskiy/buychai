// Keep the original WebP textures and the crop coordinates used on mobile.
export default function ArtFilters() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        {/* Extract ink and lime masks. Leave the paper transparent so the page shows through. */}
        <filter id="b2b-panorama" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" result="inkMask" values="
            0 0 0 0 0
            0 0 0 0 0
            0 0 0 0 0
            0 -1.2 0 0 1.14" />
          <feColorMatrix in="SourceGraphic" result="limeMask" values="
            0 0 0 0 0
            0 0 0 0 0
            0 0 0 0 0
            0 1.47 -2.1 0 -.06" />
          <feFlood floodColor="var(--brand)" />
          <feComposite in2="limeMask" operator="in" result="accent" />
          <feFlood floodColor="var(--ink)" />
          <feComposite in2="inkMask" operator="in" />
          <feComposite in2="accent" operator="over" />
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>
        <filter id="b2b-shelf" colorInterpolationFilters="sRGB">
          {/* Limit the lighter lime tint to green objects, preserving neutral chrome. */}
          <feColorMatrix in="SourceGraphic" result="greens" values="
            0 0 0 0 0
            0 0 0 0 0
            0 0 0 0 0
            -4 5 -1 0 -.25" />
          <feColorMatrix in="SourceGraphic" result="lime" values="
            .45 .45 0 0 .09
            0 .92 0 0 .08
            0 .57 .34 0 .07
            0 0 0 1 0" />
          <feComposite in="lime" in2="greens" operator="in" />
          <feComposite in2="SourceGraphic" operator="over" />
        </filter>
      </defs>
    </svg>
  );
}

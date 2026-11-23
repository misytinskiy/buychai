const forms = [
  { name: "Whole leaf", paths: ["M45 126C19 79 56 43 111 24C119 81 101 121 45 126Z", "M35 143L101 40M52 116L45 84M66 94L91 87M80 73L77 50"] },
  { name: "Needles", paths: ["M43 133Q39 67 56 28Q58 83 43 133Z", "M70 140Q68 78 88 39Q88 98 70 140Z", "M96 132Q100 78 119 57Q114 107 96 132Z"] },
  { name: "Spiral", paths: ["M113 128C63 155 22 116 31 74C38 38 83 24 111 48C142 76 122 117 90 119C63 122 46 99 55 77C64 56 91 57 101 73C112 91 94 105 82 96C73 89 78 80 85 82"] },
  { name: "Rolled pearls", paths: ["M58 79C39 83 28 69 34 55C40 40 62 40 69 54C75 65 68 76 58 79Z", "M109 86C89 89 81 75 86 62C92 46 113 48 120 62C126 74 118 84 109 86Z", "M80 126C61 132 47 118 52 103C57 88 79 84 90 98C100 112 92 122 80 126Z", "M42 60Q54 52 63 61M95 69Q105 61 115 70M61 108Q75 97 85 110"] },
  { name: "Tea cake", solid: true, paths: ["M23 83C23 53 47 31 80 31C113 31 137 53 137 83C137 113 113 136 80 136C47 136 23 113 23 83Z"] },
  { name: "Brick", paths: ["M28 58L113 42L137 60V116L51 135L28 115Z", "M28 58L51 77L137 60M51 77V135", "M64 91L122 79M64 104L122 92M64 117L122 105"] },
  { name: "Tea nest", paths: ["M27 85C27 55 51 39 80 39C109 39 133 55 133 85C133 118 111 135 80 135C49 135 27 118 27 85Z", "M28 80C36 106 124 106 132 80", "M52 71C52 56 108 56 108 71C108 91 52 91 52 71Z", "M62 75Q80 62 98 75"] },
  { name: "Powder", paths: ["M24 119C42 114 48 96 61 88C69 82 72 63 81 64C92 66 94 88 105 94C116 101 121 115 139 119Z", "M58 105L68 98M89 88L95 97M78 112L87 113", "M37 132H39M58 140H60M112 135H114M126 143H128M24 138H26"] },
  { name: "Blooming tea", paths: ["M54 113C29 94 36 64 49 46L70 84C56 61 59 39 68 25L81 77C82 50 96 36 109 33L96 86C109 65 121 59 130 62C131 88 117 108 105 115Z", "M54 113L105 115L103 124L56 123Z", "M57 124L44 140Q80 153 116 140L103 124", "M68 130L63 141M80 130V144M92 130L99 141"] },
];

export default function TeaForms() {
  return (
    <figure className="tea-forms" aria-labelledby="tea-forms-title">
      <figcaption id="tea-forms-title" className="tea-forms-heading">
        <span>[ THE SHAPES OF TEA ]</span><span>01—09</span>
      </figcaption>
      <ol className="tea-forms-grid">
        {forms.map((form, index) => (
          <li key={form.name} className={`tea-form${form.solid ? " tea-form-solid" : ""}`}>
            <svg viewBox="0 0 160 170" fill="none" aria-hidden="true">
              {form.paths.map((path, i) => <path key={i} d={path} />)}
              {form.solid && <ellipse className="tea-cake-center" cx="80" cy="83" rx="10" ry="8" />}
            </svg>
            <span className="tea-form-label"><span className="tea-form-number">0{index + 1}</span>{form.name}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

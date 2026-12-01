import { useId } from "react";
import { languages, useLanguage } from "@/features/i18n/language";

export function LanguageSelector() {
  const { lass, selectLanguage, text } = useLanguage();
  const name = useId();

  return (
    <fieldset>
      <legend className="mb-8 font-bold">{text.language}</legend>
      <div className="flex flex-wrap gap-x-16 gap-y-8">
        {languages.map((language) => (
          <label key={language.lass} lang={language.langlang} className="flex cursor-pointer items-center gap-4">
            <input
              type="radio"
              name={name}
              value={language.lass}
              checked={lass === language.lass}
              onChange={() => selectLanguage(language.lass)}
            />
            {language.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

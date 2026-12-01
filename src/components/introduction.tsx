import { APP_TITLE } from "@/features/constants/appTitle";
import { LanguageSelector } from "./languageSelector";
import { useLanguage } from "@/features/i18n/language";
import { useState } from "react";
import { Link } from "./link";
import { ProjectLinks } from "./projectLinks";

import { ChatConnectionFields, ChatConnectionProps } from "./chatConnectionFields";

export const Introduction = (props: ChatConnectionProps) => {
  const [opened, setOpened] = useState(true);

  const { text } = useLanguage();
  return opened ? (
    <div className="absolute z-40 w-full h-full px-24 py-40  bg-black/30 font-M_PLUS_2">
      <div className="mx-auto my-auto max-w-3xl max-h-full p-24 overflow-auto bg-white rounded-16">
        <ProjectLinks />
        <LanguageSelector />
        <div className="my-24">
          <button
            type="button"
            onClick={() => {
              setOpened(false);
            }}
            className="font-bold bg-secondary hover:bg-secondary-hover active:bg-secondary-press disabled:bg-secondary-disabled text-white px-24 py-8 rounded-oval"
          >
            {text.start}
          </button>
        </div>
        <div className="my-24">
          <h1 className="my-8 font-bold typography-20 text-secondary">{APP_TITLE}</h1>
          <p className="my-8">{text.localAiDescription}</p>
          <p>{text.description}</p>
          <p className="my-8">{text.avatarTerms}</p>
          <Link url="https://github.com/pixiv/ChatVRM" label={text.source} />
        </div>
        <ChatConnectionFields {...props} />
      </div>
    </div>
  ) : null;
};

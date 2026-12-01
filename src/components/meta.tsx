import { APP_TITLE } from "@/features/constants/appTitle";
import { useLanguage } from "@/features/i18n/language";
import Head from "next/head";
export const Meta = () => {
  const { text } = useLanguage();
  const description = text.description;
  return (
    <Head>
      <title>{APP_TITLE}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={APP_TITLE} />
      <meta property="og:description" content={description} />
      <meta name="twitter:title" content={APP_TITLE} />
      <meta name="twitter:description" content={description} />
    </Head>
  );
};

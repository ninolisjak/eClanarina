import { clubThemeCss } from "@/lib/theme";

interface Props {
  primary?: string | null;
  secondary?: string | null;
}

export default function ClubThemeStyle({ primary, secondary }: Props) {
  const css = clubThemeCss(primary, secondary);
  if (!css) return null;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}

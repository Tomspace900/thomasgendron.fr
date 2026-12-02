import type { SkinDef } from "../types";
import { Header } from "./Header";
import { Page } from "./Page";
import { Chrome } from "./Chrome";

export const markdown: SkinDef = {
  name: "markdown",
  label: ".md",
  Header,
  Page,
  Chrome,
};

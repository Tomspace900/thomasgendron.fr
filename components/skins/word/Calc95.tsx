"use client";

import { useState } from "react";
import type { Locale } from "@/content/i18n";
import { W95Button } from "./Win95UI";

type Operator = "+" | "-" | "*" | "/";

function compute(a: number, b: number, op: Operator): number {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  if (b === 0) return Number.NaN;
  return a / b;
}

/** Calculatrice Windows 95 fonctionnelle, confortable sur mobile et desktop. */
export function Calc95({ locale }: { locale: Locale }) {
  const errLabel = locale === "fr" ? "Erreur" : "Error";
  const [display, setDisplay] = useState("0");
  const [stored, setStored] = useState<number | null>(null);
  const [op, setOp] = useState<Operator | null>(null);
  const [fresh, setFresh] = useState(true);

  const isError = display === "Erreur" || display === "Error";

  function formatDisplay(n: number): string {
    if (!Number.isFinite(n)) return errLabel;
    return String(Number(n.toPrecision(10)));
  }

  function inputDigit(d: string) {
    if (isError || fresh) {
      setDisplay(d);
      setFresh(false);
    } else if (display.length < 12) {
      setDisplay(display === "0" ? d : display + d);
    }
  }

  function inputDecimal() {
    if (isError || fresh) {
      setDisplay("0.");
      setFresh(false);
    } else if (!display.includes(".")) {
      setDisplay(`${display}.`);
    }
  }

  function chooseOp(nextOp: Operator) {
    const cur = parseFloat(display);
    if (Number.isNaN(cur)) return;
    if (stored !== null && op && !fresh) {
      const res = compute(stored, cur, op);
      setDisplay(formatDisplay(res));
      setStored(Number.isFinite(res) ? res : null);
    } else {
      setStored(cur);
    }
    setOp(nextOp);
    setFresh(true);
  }

  function evaluate() {
    if (stored === null || !op) return;
    const cur = parseFloat(display);
    if (Number.isNaN(cur)) return;
    const res = compute(stored, cur, op);
    setDisplay(formatDisplay(res));
    setStored(null);
    setOp(null);
    setFresh(true);
  }

  function clearAll() {
    setDisplay("0");
    setStored(null);
    setOp(null);
    setFresh(true);
  }

  function clearEntry() {
    setDisplay("0");
    setFresh(true);
  }

  function backspace() {
    if (fresh || isError) return;
    if (display.length <= 1 || (display.length === 2 && display.startsWith("-"))) {
      setDisplay("0");
      return;
    }
    setDisplay(display.slice(0, -1));
  }

  function negate() {
    if (display === "0" || isError) return;
    setDisplay(display.startsWith("-") ? display.slice(1) : `-${display}`);
  }

  const numBtn =
    "h-11 w-full text-[15px] font-bold !text-[#000080] sm:h-8 sm:text-[13px]";
  const opBtn =
    "h-11 w-full text-[15px] font-bold !text-[#b91c1c] sm:h-8 sm:text-[13px]";

  return (
    <div className="mx-auto w-full max-w-[320px] bg-[#c0c0c0] p-3 font-[Arial,Helvetica,sans-serif] select-none sm:w-[240px] sm:p-2.5">
      {/* Écran LCD blanc enfoncé */}
      <div className="w95-sunken mb-3 overflow-hidden bg-white px-3 py-2 text-right font-mono text-[22px] leading-snug text-black sm:mb-2 sm:px-2 sm:py-1 sm:text-[17px]">
        {display}
      </div>

      {/* Ligne Back / CE / C */}
      <div className="mb-2 grid grid-cols-3 gap-1.5 sm:mb-1.5 sm:gap-1">
        <W95Button
          size="icon"
          onClick={backspace}
          aria-label={locale === "fr" ? "Effacer le dernier chiffre" : "Backspace"}
          className={opBtn}
        >
          ←
        </W95Button>
        <W95Button size="icon" onClick={clearEntry} className={opBtn}>
          CE
        </W95Button>
        <W95Button size="icon" onClick={clearAll} className={opBtn}>
          C
        </W95Button>
      </div>

      {/* Pavé numérique 4x4 */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-1">
        <W95Button size="icon" onClick={() => inputDigit("7")} className={numBtn}>7</W95Button>
        <W95Button size="icon" onClick={() => inputDigit("8")} className={numBtn}>8</W95Button>
        <W95Button size="icon" onClick={() => inputDigit("9")} className={numBtn}>9</W95Button>
        <W95Button size="icon" onClick={() => chooseOp("/")} className={opBtn}>/</W95Button>

        <W95Button size="icon" onClick={() => inputDigit("4")} className={numBtn}>4</W95Button>
        <W95Button size="icon" onClick={() => inputDigit("5")} className={numBtn}>5</W95Button>
        <W95Button size="icon" onClick={() => inputDigit("6")} className={numBtn}>6</W95Button>
        <W95Button size="icon" onClick={() => chooseOp("*")} className={opBtn}>*</W95Button>

        <W95Button size="icon" onClick={() => inputDigit("1")} className={numBtn}>1</W95Button>
        <W95Button size="icon" onClick={() => inputDigit("2")} className={numBtn}>2</W95Button>
        <W95Button size="icon" onClick={() => inputDigit("3")} className={numBtn}>3</W95Button>
        <W95Button size="icon" onClick={() => chooseOp("-")} className={opBtn}>-</W95Button>

        <W95Button size="icon" onClick={() => inputDigit("0")} className={numBtn}>0</W95Button>
        <W95Button size="icon" onClick={negate} className={numBtn}>+/-</W95Button>
        <W95Button size="icon" onClick={inputDecimal} className={numBtn}>.</W95Button>
        <W95Button size="icon" onClick={() => chooseOp("+")} className={opBtn}>+</W95Button>

        <W95Button size="icon" onClick={evaluate} className={`${opBtn} col-span-4`}>
          =
        </W95Button>
      </div>
    </div>
  );
}

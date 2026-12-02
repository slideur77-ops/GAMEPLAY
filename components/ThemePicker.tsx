"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition, type CSSProperties } from "react";
import { CheckIcon, ImageIcon } from "@/components/icons";
import { updateGameHue, updateGameTheme } from "@/lib/actions/images";
import { THEME_LABELS, THEME_START_HUES, THEMES } from "@/lib/constants";
import { detectImageColors } from "@/lib/image-theme";
import { intensityFactor, themeScopeProps } from "@/lib/theme-scope";
import type { GameImageFields, Theme } from "@/lib/types";

// « Couleur de la fiche » (R6, revue en R12 ; DESIGN.md, « Teinte exacte (R12) » et Fiche), dans « Infos ».
// - « Couleur de l'image » : la teinte exacte lue dans l'image du jeu. Cochée d'office quand le jeu a une
//   teinte ; la choisir relit l'image et enregistre sa teinte (updateGameHue). Sans image : grisée.
// - 8 pastilles rondes, une par thème, avec leur nom écrit dessous (la couleur n'est jamais la seule
//   information) : elles enregistrent le thème et remettent la teinte à vide (updateGameTheme).
//   Groupe de boutons radio : flèches pour changer, Tab pour sortir.
// - Curseur « Teinte » (0 à 359°, flèches du clavier, Début / Fin) : la page entière prend la couleur
//   en direct (la variable --game-hue est posée sur le conteneur de la fiche), et elle est enregistrée
//   au relâchement (souris ou doigt levé, sortie du curseur) ; au clavier, une demi-seconde après la
//   dernière touche (une série de flèches = un seul enregistrement).
// - R16 : curseur « Intensité » (25 à 100 %, par pas de 5) sous « Teinte », qui marche de la même façon
//   (variable --game-intensity) : une couleur plus douce, même clarté. « Couleur de l'image » enregistre
//   la teinte et l'intensité lues dans l'image ; une pastille remet les deux à vide.
// - La couleur de chaque pastille vient de son propre data-theme ou data-hue : aucune couleur en dur.
// - Retour : « Couleur enregistrée » en success-text, ou le message d'erreur (l'ancienne couleur revient).
// La page entière prend la couleur enregistrée quand le serveur a répondu (revalidatePath).

type ThemePickerProps = {
  gameId: string;
  theme: Theme;
  hue: number | null;
  // Intensité enregistrée (R16 : 25 à 100), ou null (100)
  intensity: number | null;
  image: GameImageFields;
};

type Choice = { theme: Theme; hue: number | null; intensity: number | null };
type SaveState = { kind: "idle" } | { kind: "saved" } | { kind: "error"; message: string };

// Délai après la dernière touche du curseur avant l'enregistrement
const KEYBOARD_SAVE_DELAY_MS = 500;

const IMAGE_UNREADABLE = "Impossible de lire les couleurs de l'image. Choisis une pastille ou règle la teinte.";

// Intensité sans valeur enregistrée : la couleur entière
const FULL_INTENSITY = 100;

// Montre une teinte et son intensité sur le conteneur de la fiche (celui qui porte data-theme), ou les
// retire (hue null). Le serveur renvoie ensuite la même chose : la page ne change pas quand il répond.
function showHueOnPage(element: HTMLElement | null, hue: number | null, intensity: number | null) {
  const scope = element?.closest<HTMLElement>("main[data-theme]");
  if (!scope) return;
  if (hue === null) {
    scope.removeAttribute("data-hue");
    scope.style.removeProperty("--game-hue");
    scope.style.removeProperty("--game-intensity");
    return;
  }
  scope.setAttribute("data-hue", "");
  scope.style.setProperty("--game-hue", String(hue));
  if (intensity === null) scope.style.removeProperty("--game-intensity");
  else scope.style.setProperty("--game-intensity", String(intensityFactor(intensity)));
}

export default function ThemePicker({ gameId, theme, hue, intensity, image }: ThemePickerProps) {
  const [shown, setShown] = useOptimistic<Choice>({ theme, hue, intensity });
  // Position des curseurs pendant qu'on les déplace (avant l'enregistrement)
  const [sliderHue, setSliderHue] = useState<number | null>(null);
  const [sliderIntensity, setSliderIntensity] = useState<number | null>(null);
  const [pending, startSaving] = useTransition();
  const [saveState, setSaveState] = useState<SaveState>({ kind: "idle" });
  const rootRef = useRef<HTMLFieldSetElement>(null);
  const keyboardTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Le composant disparaît : plus d'enregistrement en attente
  useEffect(() => {
    const timer = keyboardTimer;
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
    };
  }, []);

  function clearKeyboardTimer() {
    if (keyboardTimer.current !== null) clearTimeout(keyboardTimer.current);
    keyboardTimer.current = null;
  }

  const hasImage = image.steamAppId !== null || image.imageUrl !== null;
  // Teinte et intensité montrées : celles des curseurs pendant un réglage, sinon celles enregistrées.
  // Sans teinte exacte, les curseurs partent de la teinte de départ du thème et de l'intensité entière.
  const currentHue =
    sliderHue ?? (sliderIntensity !== null ? (shown.hue ?? THEME_START_HUES[shown.theme]) : shown.hue);
  const rangeValue = currentHue ?? THEME_START_HUES[shown.theme];
  const currentIntensity = sliderIntensity ?? (currentHue !== null ? shown.intensity : null);
  const intensityValue = currentIntensity ?? FULL_INTENSITY;
  const selectedLabel =
    currentHue === null
      ? THEME_LABELS[shown.theme]
      : intensityValue < FULL_INTENSITY
        ? `Teinte ${currentHue}° · ${intensityValue} %`
        : `Teinte ${currentHue}°`;

  // Enregistre un choix ; en cas d'erreur, l'ancienne couleur revient sur la page
  function save(next: Choice, action: () => Promise<{ formError?: string }>) {
    setSaveState({ kind: "idle" });
    const previous = { theme, hue, intensity };
    startSaving(async () => {
      setShown(next);
      showHueOnPage(rootRef.current, next.hue, next.intensity);
      const result = await action();
      setSliderHue(null);
      setSliderIntensity(null);
      if (result.formError) {
        showHueOnPage(rootRef.current, previous.hue, previous.intensity);
        setSaveState({ kind: "error", message: result.formError });
      } else {
        setSaveState({ kind: "saved" });
      }
    });
  }

  function chooseTheme(next: Theme) {
    if (shown.hue === null && next === shown.theme) return;
    save({ theme: next, hue: null, intensity: null }, () => updateGameTheme(gameId, next));
  }

  function chooseImageColor() {
    if (!hasImage) return;
    setSaveState({ kind: "idle" });
    startSaving(async () => {
      const detected = await detectImageColors(image);
      if (detected === null) {
        setSaveState({ kind: "error", message: IMAGE_UNREADABLE });
        return;
      }
      setShown({ theme: shown.theme, hue: detected.hue, intensity: detected.intensity });
      showHueOnPage(rootRef.current, detected.hue, detected.intensity);
      const result = await updateGameHue(gameId, detected.hue, detected.intensity);
      if (result.formError) {
        showHueOnPage(rootRef.current, hue, intensity);
        setSaveState({ kind: "error", message: result.formError });
      } else {
        setSaveState({ kind: "saved" });
      }
    });
  }

  // Un curseur bouge : la page suit en direct, rien n'est encore enregistré
  function moveHueSlider(value: number) {
    setSaveState({ kind: "idle" });
    setSliderHue(value);
    showHueOnPage(rootRef.current, value, currentIntensity);
  }

  function moveIntensitySlider(value: number) {
    setSaveState({ kind: "idle" });
    setSliderIntensity(value);
    showHueOnPage(rootRef.current, rangeValue, value);
  }

  // Relâché : la teinte est enregistrée si elle a changé
  // Touche relâchée : l'enregistrement attend la fin de la série de touches
  function scheduleKeyboardSave() {
    clearKeyboardTimer();
    keyboardTimer.current = setTimeout(releaseSlider, KEYBOARD_SAVE_DELAY_MS);
  }

  function releaseSlider() {
    clearKeyboardTimer();
    const nextHue = currentHue;
    const nextIntensity = currentIntensity;
    if (nextHue === null || (nextHue === shown.hue && nextIntensity === shown.intensity)) {
      setSliderHue(null);
      setSliderIntensity(null);
      return;
    }
    save({ theme: shown.theme, hue: nextHue, intensity: nextIntensity }, () =>
      updateGameHue(gameId, nextHue, nextIntensity),
    );
  }

  return (
    <fieldset ref={rootRef} className="flex flex-col gap-3">
      <legend className="mb-3 flex w-full items-baseline justify-between gap-3 text-sm text-muted-foreground">
        Couleur de la fiche
        <span className="font-semibold text-foreground">{selectedLabel}</span>
      </legend>

      {/* Couleur de l'image (R12) : radio du même groupe que les pastilles */}
      <label
        className={`group flex min-h-11 items-center gap-3 rounded-md border px-3 py-2 transition-colors ${
          hasImage ? "cursor-pointer hover:bg-surface-2" : "cursor-not-allowed opacity-60"
        } ${shown.hue !== null ? "border-accent-text" : "border-border"} has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-accent-text`}
      >
        <input
          type="radio"
          name="sheet-theme"
          value="image"
          checked={shown.hue !== null}
          disabled={!hasImage}
          onChange={chooseImageColor}
          className="peer sr-only"
        />
        <span
          {...themeScopeProps(shown.theme, currentHue ?? rangeValue, currentIntensity)}
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent"
        >
          {shown.hue !== null ? <CheckIcon className="size-4" /> : <ImageIcon className="size-4" />}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="text-sm font-semibold text-foreground">Couleur de l&apos;image</span>
          <span className="text-xs text-muted-foreground">
            {hasImage ? "La teinte et l'intensité de l'image du jeu" : "Choisis d'abord une image"}
          </span>
        </span>
      </label>

      <div className="grid grid-cols-4 gap-x-2 gap-y-3">
        {THEMES.map((option) => {
          const checked = shown.hue === null && shown.theme === option;
          return (
            <label key={option} className="group flex cursor-pointer flex-col items-center gap-1.5">
              <input
                type="radio"
                name="sheet-theme"
                value={option}
                checked={checked}
                onChange={() => chooseTheme(option)}
                className="peer sr-only"
              />
              <span
                data-theme={option}
                className="flex size-8 items-center justify-center rounded-full bg-accent text-on-accent ring-offset-2 ring-offset-surface transition-[scale,box-shadow] group-hover:scale-110 peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent-text motion-safe:active:scale-95"
              >
                {checked && <CheckIcon className="size-4 animate-pulse-once" />}
              </span>
              <span className={`text-xs ${checked ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                {THEME_LABELS[option]}
              </span>
            </label>
          );
        })}
      </div>

      {/* Curseur « Teinte » (R12) : bande des teintes (utilité hue-slider de app/globals.css) */}
      <div className="mt-1 flex flex-col gap-2">
        <label htmlFor={`${gameId}-hue`} className="flex items-baseline justify-between text-sm text-muted-foreground">
          Teinte
          <span className="font-mono text-xs text-foreground">{rangeValue}°</span>
        </label>
        <input
          id={`${gameId}-hue`}
          type="range"
          min={0}
          max={359}
          step={1}
          value={rangeValue}
          aria-valuetext={`${rangeValue} degrés`}
          onChange={(event) => moveHueSlider(Number(event.currentTarget.value))}
          onPointerUp={releaseSlider}
          onKeyDown={clearKeyboardTimer}
          onKeyUp={scheduleKeyboardSave}
          onBlur={releaseSlider}
          className="hue-slider w-full"
        />
      </div>

      {/* Curseur « Intensité » (R16) : de la teinte très douce à la teinte entière (utilité intensity-track) */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor={`${gameId}-intensity`}
          className="flex items-baseline justify-between text-sm text-muted-foreground"
        >
          Intensité
          <span className="font-mono text-xs text-foreground">{intensityValue} %</span>
        </label>
        <input
          id={`${gameId}-intensity`}
          type="range"
          min={25}
          max={100}
          step={5}
          value={intensityValue}
          aria-valuetext={`${intensityValue} pour cent`}
          onChange={(event) => moveIntensitySlider(Number(event.currentTarget.value))}
          onPointerUp={releaseSlider}
          onKeyDown={clearKeyboardTimer}
          onKeyUp={scheduleKeyboardSave}
          onBlur={releaseSlider}
          style={{ "--slider-hue": rangeValue } as CSSProperties}
          className="hue-slider intensity-track w-full"
        />
      </div>

      {/* Retour de l'enregistrement, annoncé aux lecteurs d'écran ; la hauteur est réservée */}
      <p role="status" className="flex min-h-5 items-center gap-1.5 text-xs">
        {pending ? (
          <span className="text-muted-foreground">Enregistrement…</span>
        ) : saveState.kind === "saved" ? (
          <span className="flex animate-fade-in items-center gap-1.5 text-success-text">
            <CheckIcon className="size-4" />
            Couleur enregistrée
          </span>
        ) : saveState.kind === "error" ? (
          <span className="text-danger-text">{saveState.message}</span>
        ) : null}
      </p>
    </fieldset>
  );
}

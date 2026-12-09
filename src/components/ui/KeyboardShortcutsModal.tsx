"use client";

import { useEffect, useId, useRef } from "react";
import { Keyboard, X } from "lucide-react";
import { Button } from "./Button";

export interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS: Array<{ keys: string[]; action: string }> = [
  {
    keys: ["?"],
    action: "Открыть или закрыть окно горячих клавиш",
  },
  {
    keys: ["Tab", "Shift + Tab"],
    action: "Последовательная навигация по всем элементам интерфейса",
  },
  {
    keys: ["←", "→"],
    action: "Предыдущая / следующая карточка в режиме Chunked Cards",
  },
  {
    keys: ["↑", "↓"],
    action: "Переместить линейку фокуса (Focus Ruler) в Stream Mode",
  },
  {
    keys: ["Esc"],
    action: "Пропустить заставку, отключить линейку фокуса или закрыть окно",
  },
  {
    keys: ["Space", "Enter"],
    action: "Активация кнопок, переключателей, вкладок и чекбоксов",
  },
];

/**
 * Accessible native <dialog> modal listing keyboard navigation shortcuts.
 * Uses top-layer showModal() for automatic focus containment, Esc close, and focus restoration.
 */
export function KeyboardShortcutsModal({
  isOpen,
  onClose,
}: KeyboardShortcutsModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      className="ne-dialog m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-[#404040] bg-[#0A0A0A] p-6 text-white shadow-none"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#262626] pb-4 mb-5">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#404040] bg-black text-white"
          >
            <Keyboard className="h-4 w-4" />
          </span>
          <div>
            <h2
              id={titleId}
              className="text-base font-semibold tracking-[-0.015em] text-white"
            >
              Клавиатурная навигация
            </h2>
            <p className="text-xs text-[#A3A3A3]">
              Полное управление NeuroEase без использования мыши
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          aria-label="Закрыть окно горячих клавиш"
          className="min-w-10 px-2"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <table className="w-full border-collapse text-left">
        <caption className="visually-hidden">
          Список горячих клавиш для управления NeuroEase
        </caption>
        <thead>
          <tr className="border-b border-[#262626] text-[11px] font-mono uppercase tracking-[0.12em] text-[#A3A3A3]">
            <th scope="col" className="pb-2.5 pr-4 font-medium">
              Клавиша
            </th>
            <th scope="col" className="pb-2.5 font-medium">
              Действие
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#171717]">
          {SHORTCUTS.map((item) => (
            <tr key={item.action}>
              <td className="py-3 pr-4 align-top whitespace-nowrap">
                <div className="flex flex-wrap items-center gap-1.5">
                  {item.keys.map((keyLabel) => (
                    <kbd
                      key={keyLabel}
                      className="rounded-md border border-[#404040] bg-black px-2 py-0.5 font-mono text-xs text-white"
                    >
                      {keyLabel}
                    </kbd>
                  ))}
                </div>
              </td>
              <td className="py-3 text-xs leading-relaxed text-[#E5E5E5]">
                {item.action}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 flex justify-end border-t border-[#262626] pt-4">
        <Button variant="primary" size="sm" onClick={onClose}>
          Закрыть
        </Button>
      </div>
    </dialog>
  );
}

"use client";

import { useId, useState } from "react";
import { Check, ListChecks } from "lucide-react";
import type { TaskMicroStep } from "@/lib/types";
import { cn } from "@/lib/cn";
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";

const INITIAL_STEPS: TaskMicroStep[] = [
  {
    id: "step-1",
    title: "Сформулировать одну понятную цель на 10 минут",
    estimatedMinutes: 2,
    completed: false,
  },
  {
    id: "step-2",
    title: "Убрать лишние вкладки и оставить один источник",
    estimatedMinutes: 3,
    completed: false,
  },
  {
    id: "step-3",
    title: "Выполнить первый микро-шаг без оценки качества",
    estimatedMinutes: 5,
    completed: false,
  },
];

function decomposeTaskPrompt(rawTask: string): TaskMicroStep[] {
  const cleaned = rawTask.trim();
  if (!cleaned) return INITIAL_STEPS;

  const chunks = cleaned
    .split(/[,.;\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (chunks.length >= 2) {
    return chunks.slice(0, 5).map((chunk, index) => ({
      id: `custom-${index}-${chunk.slice(0, 8)}`,
      title: chunk.charAt(0).toUpperCase() + chunk.slice(1),
      estimatedMinutes: 5,
      completed: false,
    }));
  }

  return [
    {
      id: "auto-1",
      title: `Открыть материалы по задаче «${cleaned}»`,
      estimatedMinutes: 2,
      completed: false,
    },
    {
      id: "auto-2",
      title: `Сделать черновой каркас для «${cleaned}»`,
      estimatedMinutes: 8,
      completed: false,
    },
    {
      id: "auto-3",
      title: "Проверить результат по одному критерию и завершить",
      estimatedMinutes: 5,
      completed: false,
    },
  ];
}

/**
 * Cognitive task decomposer module turning overwhelming prompts into low-friction micro-steps.
 */
export function TaskDecomposer() {
  const inputId = useId();
  const [taskInput, setTaskInput] = useState("");
  const [steps, setSteps] = useState<TaskMicroStep[]>(INITIAL_STEPS);

  const toggleStep = (id: string) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === id ? { ...step, completed: !step.completed } : step
      )
    );
  };

  const handleDecompose = (event: React.FormEvent) => {
    event.preventDefault();
    setSteps(decomposeTaskPrompt(taskInput));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Декомпозитор задач</CardTitle>
        <CardDescription>
          Разбиение объёмной задачи на спокойные последовательные микро-шаги
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleDecompose} className="flex flex-col gap-3 mb-5">
        <label htmlFor={inputId} className="text-xs font-medium text-[#A3A3A3]">
          Опишите задачу (можно перечислить этапы через запятую)
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id={inputId}
            type="text"
            value={taskInput}
            onChange={(event) => setTaskInput(event.target.value)}
            placeholder="Например: прочитать статью, выписать тезисы, отправить отчёт"
            className="flex-1 min-h-11 rounded-xl border border-[#262626] bg-black px-3.5 py-2 text-sm text-white placeholder:text-[#737373]"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            leadingIcon={<ListChecks className="h-4 w-4" />}
          >
            Разбить
          </Button>
        </div>
      </form>

      <ul className="space-y-2" aria-label="Микро-шаги задачи">
        {steps.map((step, index) => (
          <li key={step.id}>
            <button
              type="button"
              aria-pressed={step.completed}
              onClick={() => toggleStep(step.id)}
              className={cn(
                "w-full flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 min-h-11 text-left transition-colors duration-150 cursor-pointer",
                step.completed
                  ? "border-[#262626] bg-black text-[#737373]"
                  : "border-[#262626] bg-[#121212] text-white hover:border-[#404040]"
              )}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                    step.completed
                      ? "border-white bg-white text-black"
                      : "border-[#404040] bg-black text-transparent"
                  )}
                >
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
                <span
                  className={cn(
                    "text-sm",
                    step.completed && "line-through"
                  )}
                >
                  <span className="font-mono text-xs text-[#737373] mr-2">
                    0{index + 1}
                  </span>
                  {step.title}
                </span>
              </span>
              <span className="font-mono text-xs tabular-nums text-[#A3A3A3] shrink-0">
                {step.estimatedMinutes} мин
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

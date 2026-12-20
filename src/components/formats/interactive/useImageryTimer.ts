import { useEffect, useState } from "react";
import type { TopicContent } from "@/data/topic-schema";
import { trackActivity } from "@/lib/analytics/activity";

const ONE_SECOND_MS = 1000;

export type ImagerySteps = TopicContent["guidedImagery"]["steps"];

/** The current step and its countdown; moving to another step resets and stops the timer. */
export function useImageryTimer(steps: ImagerySteps) {
  const [stepIdx, setStepIdx] = useState(0);
  const step = steps[stepIdx];
  const [secondsLeft, setSecondsLeft] = useState(step.durationSec);
  const [isRunning, setIsRunning] = useState(false);

  function goToStep(nextIdx: number) {
    trackActivity("step_open", { step_number: nextIdx + 1, step_count: steps.length });
    setStepIdx(nextIdx);
    setSecondsLeft(steps[nextIdx].durationSec);
    setIsRunning(false);
  }

  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;
    const ticker = setInterval(() => {
      setSecondsLeft((seconds) => {
        if (seconds <= 1) {
          setIsRunning(false);
          return 0;
        }
        return seconds - 1;
      });
    }, ONE_SECOND_MS);
    return () => clearInterval(ticker);
  }, [isRunning, secondsLeft]);

  const hasRunOut = secondsLeft === 0;
  useEffect(() => {
    if (hasRunOut) trackActivity("timer_finish", { step_number: stepIdx + 1 });
  }, [hasRunOut, stepIdx]);

  const toggleTimer = () => {
    trackActivity(isRunning ? "timer_pause" : "timer_start", { step_number: stepIdx + 1, seconds_left: secondsLeft });
    if (secondsLeft === 0) setSecondsLeft(step.durationSec);
    setIsRunning((wasRunning) => !wasRunning);
  };

  return { stepIdx, step, secondsLeft, isRunning, goToStep, toggleTimer };
}

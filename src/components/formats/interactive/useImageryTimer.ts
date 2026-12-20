import { useEffect, useState } from "react";
import type { TopicContent } from "@/data/topic-schema";
import { trackActivity } from "@/lib/analytics/activity";

const ONE_SECOND_MILLISECONDS = 1000;

export type ImagerySteps = TopicContent["guidedImagery"]["steps"];

const toggleIsRunning = (wasRunning: boolean) => !wasRunning;

/** The current step and its countdown; moving to another step resets and stops the timer. */
export function useImageryTimer(steps: ImagerySteps) {
  const [stepIndex, setStepIndex] = useState(0);
  const step = steps[stepIndex];
  const [secondsLeft, setSecondsLeft] = useState(step.durationSeconds);
  const [isRunning, setIsRunning] = useState(false);

  function goToStep(nextIndex: number) {
    trackActivity("step_open", { step_number: nextIndex + 1, step_count: steps.length });
    setStepIndex(nextIndex);
    setSecondsLeft(steps[nextIndex].durationSeconds);
    setIsRunning(false);
  }
  const runCountdown = () => {
    if (!isRunning || secondsLeft <= 0) return;
    const updateInterval = () => {
      const updateSecondsLeft = (seconds: number) => {
        if (seconds <= 1) {
          setIsRunning(false);
          return 0;
        }
        return seconds - 1;
      };
      setSecondsLeft(updateSecondsLeft);
    };
    const ticker = setInterval(updateInterval, ONE_SECOND_MILLISECONDS);
    return () => clearInterval(ticker);
  };

  useEffect(runCountdown, [isRunning, secondsLeft]);

  const hasRunOut = secondsLeft === 0;
  const reportTimerFinish = () => {
    if (hasRunOut) trackActivity("timer_finish", { step_number: stepIndex + 1 });
  };
  useEffect(reportTimerFinish, [hasRunOut, stepIndex]);

  const toggleTimer = () => {
    trackActivity(isRunning ? "timer_pause" : "timer_start", { step_number: stepIndex + 1, seconds_left: secondsLeft });
    if (secondsLeft === 0) setSecondsLeft(step.durationSeconds);
    setIsRunning(toggleIsRunning);
  };

  return { stepIndex, step, secondsLeft, isRunning, goToStep, toggleTimer };
}

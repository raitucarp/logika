import { createContext, useContext } from "react";

/**
 * Whether the scene may move: wind, smoke, birds, ink seeping in. Off at the weakest quality and for visitors who ask
 * their system for less motion; everything that moves then holds one still pose.
 */
export const StageMotionContext = createContext(true);

export const useStageMotion = () => useContext(StageMotionContext);

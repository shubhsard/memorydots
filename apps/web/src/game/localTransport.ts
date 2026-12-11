import { GameSession } from "@memorydots/session";
import type { GameTransport } from "./transport";

/**
 * Runs the engine in the same process as the UI (Local and Bot modes). All of the behaviour (the engine, the
 * stall clock and the handoff pause after a dot is added) lives in the shared `GameSession`, which the Remote
 * server runs too; this class only gives it the name the UI knows and checks that it fits `GameTransport`.
 */
export class LocalTransport extends GameSession implements GameTransport {}

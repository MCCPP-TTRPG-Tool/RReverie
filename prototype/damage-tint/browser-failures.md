# Initial headless browser failures

- The sandboxed Chrome invocation exited before navigation. Crashpad reported `TransactNamedPipe: The pipe has been ended. (0x6D)` and `crash server failed to launch, self-terminating`. The managed escalation ran the same installed browser headlessly outside that sandbox.
- An intermediate run passed pointer input and tint clearing, then focused Change lane with Tab but failed to activate it when the runner sent a raw Enter event. The lane remained `Lane 2` where the runner expected `Lane 1`. This run stopped before the pixel diagnostics. The runner now sends the button’s standard Space key activation as a key-down and key-up pair.

## Frame capture follow-up

- Installed Chrome 158.0.8127.108 returned DevTools error `-32601` for `HeadlessExperimental.beginFrame`. The official standalone Headless Shell 159.0.8154.59 exposed the method.
- The first shell run loaded the gated page without enabling the DevTools Page domain. The gate stayed closed and capture stopped before frame 0. The runner now enables Page before injecting the offscreen assessment flag.
- The second shell run saved 650 desktop frames, then failed an overbroad assertion that the document animation timeline would advance on still frames after pause. The runner now checks the virtual clock over the full sequence and the animation timeline during active movement. The completed capture passed both checks.

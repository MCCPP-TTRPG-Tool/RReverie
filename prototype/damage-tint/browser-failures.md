# Initial headless browser failures

- The sandboxed Chrome invocation exited before navigation. Crashpad reported `TransactNamedPipe: The pipe has been ended. (0x6D)` and `crash server failed to launch, self-terminating`. The managed escalation ran the same installed browser headlessly outside that sandbox.
- An intermediate run passed pointer input and tint clearing, then focused Change lane with Tab but failed to activate it when the runner sent a raw Enter event. The lane remained `Lane 2` where the runner expected `Lane 1`. This run stopped before the pixel diagnostics. The runner now sends the button’s standard Space key activation as a key-down and key-up pair.

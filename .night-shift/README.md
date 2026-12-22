# Why this fork exists

A demo for the WeMakeDevs Night Shift hackathon: [Graveyard Crew](https://github.com/afreenorbit/night-shift) retires real
feature toggles from HMCTS's MIT-licensed app and fixes SonarQube issues in it.

- The code and tests are HMCTS's own. Only this folder, `night-shift.config.json` and the workflow were added to run the crew.
- The approvals are the demo owner's. HMCTS's real LaunchDarkly settings are private, so "on" is an assumption, not their
  production state. 
- Nothing here is sent to HMCTS, and this fork is not affiliated with them.
- GitHub Actions runs HMCTS's unit and component tests with coverage, then the SonarQube Cloud scan.

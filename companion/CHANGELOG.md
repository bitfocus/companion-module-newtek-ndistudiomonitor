# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Sources and Custom JSON can use variables and expressions.
- The connection status shows when the username or password is wrong.
- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.
- The username and password are only used when Studio Monitor asks for them, so the "Use web password" setting is gone.
- The password is stored as a secret.
- Feedbacks use Companion's own button styles. Colours on existing buttons are kept.

### Fixed

- Custom JSON that isn't valid is reported in the log and not sent.
- "Audio is muted" was red on red by default.

## [1.0.3]

- Sources can be typed in, as well as chosen from the list.
- The default source is "None".

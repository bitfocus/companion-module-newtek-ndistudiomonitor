# NDI Studio Monitor

Controls NDI Studio Monitor 4 and 5 through its web control page.

## Setting up the connection

- **Address and port**: of the computer that runs Studio Monitor.
- **Web username and password**: "admin" and "admin" unless you changed them. They are only used if Studio Monitor asks for them.

You can change the username and password on the Studio Monitor web page (person icon in the top bar), or remove them by deleting `C:\Users\YOURUSERNAME\AppData\Local\NewTek\Studio Monitor\authentication\web_passwords`.

The list of sources is updated every 5 seconds, and feedbacks and variables every second.

## Actions

- **Source**: sets the main source
- **Overlay PiP**: shows a source as picture in picture
- **Overlay alpha**: shows a source as an alpha overlay
- **Overlay hide**: hides either overlay
- **Audio mute** and **Audio unmute**
- **Rec start** and **Rec stop**: recording needs a main source
- **Custom JSON**: changes any other setting (see below)

## Feedbacks

- Source is selected
- Source is in overlay (PiP, alpha, or either)
- Recording is active
- Audio is muted

## Variables

- Complete name, hostname and name of the active source and of the active overlay. A complete name looks like "HOSTNAME (source name)".
- Whether a recording is active, and its time in seconds or as minutes:seconds

## Custom JSON

Sends JSON to the `/v1/configuration` page of Studio Monitor. `"version":1` is added if you leave it out. You can combine several settings in one JSON object.

| JSON                                                          | What it does                                                                                                                                                      |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `{"window":{"display_device":""}}`                            | Set NDI Studio Monitor as a window                                                                                                                                |
| `{"window":{"display_device":"Full Screen"}}`                 | Set NDI Studio Monitor in full screen mode (works only if only one desktop is available)                                                                          |
| `{"window":{"display_device":"Monitor 1"}}`                   | Or "Monitor 2" etc. set NDI Studio Monitor to full screen on the first desktop (works only if multiple extended desktops are available)                           |
| `{"record_path":"C:\\Users\\User\\Videos"}`                   | Set recording folder (double backslash is mandatory)                                                                                                              |
| `{"PTZ_controller":""}`                                       | Set the PTZ joystick to be used                                                                                                                                   |
| `{"window":{"display_device":"All Monitors"}}`                | Set NDI Studio Monitor to full screen mode across all desktops (works only if multiple extended desktops are available)                                           |
| `{"decorations":{"best_fit":true}}`                           | Scale the NDI source to fit the window size (set to false to disable source scaling)                                                                              |
| `{"audio_output":"Speakers (Realtek High Definition Audio)"}` | Changes audio output device to the specified one (device name is the same as in Windows settings)                                                                 |
| `{"decorations":{"audio_gain":-20}}`                          | Set audio gain to +0dB (SMPTE level); note that -14 = +6dB (EBU level) and so on                                                                                  |
| `{"decorations":{"enable_ndi_output":true}}`                  | Enable NDI output from NDI Studio Monitor                                                                                                                         |
| `{"decorations":{"checkerboard":true}}`                       | Display a checkerboard instead of black for the alpha channel                                                                                                     |
| `{"decorations":{"show_alpha":true}}`                         | Display a grayscale image of the alpha channel                                                                                                                    |
| `{"decorations":{"tally":true}}`                              | Enable tally                                                                                                                                                      |
| `{"decorations":{"vu_meter":true}}`                           | Enable VU meter overlay                                                                                                                                           |
| `{"decorations":{"vu_meter_scale":true}}`                     | Enable VU meter labels                                                                                                                                            |
| `{"decorations":{"center_cross":true}}`                       | Enable a center cross overlay                                                                                                                                     |
| `{"decorations":{"safe_areas":true}}`                         | Enable safe areas overlay                                                                                                                                         |
| `{"decorations":{"show_4_3":true}}`                           | Enable 4:3 aspect overlay                                                                                                                                         |
| `{"decorations":{"square_aspect":true}}`                      | Enable square aspect overlay                                                                                                                                      |
| `{"decorations":{"hide_ptz_controls":false}}`                 | Display PTZ controls overlay                                                                                                                                      |
| `{"decorations":{"show_web_address":true}}`                   | Show web address on next launch of NDI studio                                                                                                                     |
| `{"decorations":{"do_not_hide_controls":true}}`               | Force control overlays to be always on                                                                                                                            |
| `{"decorations":{"flip_horizontal":true}}`                    | Flip the displayed source horizontally                                                                                                                            |
| `{"decorations":{"flip_vertical":true}}`                      | Flip the displayed source vertically                                                                                                                              |
| `{"decorations":{"lowest_latency":true}}`                     | Enable low latency mode                                                                                                                                           |
| `{"decorations":{"hw_accel":true}}`                           | Enable hardware acceleration                                                                                                                                      |
| `{"decorations":{"low_bandwidth":true}}`                      | Enable low bandwidth mode                                                                                                                                         |
| `{"window":{"always_on_top":true}}`                           | Keep NDI Studio Monitor on top of other windows                                                                                                                   |
| `{"window":{"hide_border":true}}`                             | Hide window border                                                                                                                                                |
| `{"window":{"showcmd":1}}`                                    | Window placement: 0 hidden, 1 normal, 2 minimized, 3 maximized ([other values](https://docs.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-showwindow)) |

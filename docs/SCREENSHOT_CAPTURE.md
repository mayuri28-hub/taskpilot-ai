# Manual screenshot capture checklist

The route screenshots below still need to be captured. The automated browser capture used for this task reported a 1440 × 900 viewport, but the saved images rendered as a narrow layout with clipped navigation. Do not use or commit captures with that problem.

## Before capturing

1. Open the deployed app in Chrome at <https://taskpilot-ai-iota.vercel.app>.
2. Use the existing synthetic demo account and its sample tasks. Do not create another account or modify/delete existing tasks.
3. Open Chrome DevTools, undock it into a separate window, and enable the device toolbar. Select **Responsive**, set width **1440** and height **900**, and keep DevTools outside the area being captured.
4. In the DevTools Console, verify the page viewport and horizontal fit:

   ```js
   ({
     viewport: [window.innerWidth, window.innerHeight],
     documentWidth: document.documentElement.clientWidth,
     contentWidth: document.documentElement.scrollWidth,
     horizontalOverflow:
       document.documentElement.scrollWidth >
       document.documentElement.clientWidth
   })
   ```

   Continue only when the viewport is `[1440, 900]`, `horizontalOverflow` is `false`, and the sidebar plus its navigation are visible on authenticated routes.

5. To avoid showing account email in screenshots, add a temporary visual-only style from the Console:

   ```js
   const style = document.createElement('style');
   style.textContent =
     'aside small,input[disabled]{color:transparent!important;-webkit-text-fill-color:transparent!important}';
   document.head.append(style);
   ```

   This masks sidebar email text and disabled profile email fields in the current page only. Do not capture passwords, tokens, browser credential prompts, or real personal information. Keep the synthetic display name and sample tasks.

6. Capture the web page viewport only (not the browser chrome or DevTools window). Review each PNG at readable size before saving. Save under `docs/screenshots/` using these names:

| Route | Filename |
| --- | --- |
| `/` | `landing.png` |
| `/login` | `login.png` |
| `/dashboard` | `dashboard.png` |
| `/tasks` | `my-tasks.png` |
| `/kanban` | `kanban-board.png` |
| `/ai` | `ai-assistant.png` |
| `/analytics` | `analytics.png` |
| `/settings` | `settings.png` |

For the AI Assistant screenshot, enter **Prepare React interview**, generate a description, and wait until the result is fully displayed with the provider label visible. This creates only an AI suggestion-history record for the existing synthetic demo account.

After capture, check each image for clipped text, missing sidebar/navigation, personal details, and credentials. Remove the temporary style by reloading the page; it is not an application change.

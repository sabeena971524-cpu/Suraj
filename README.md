Railway 24/7 predictor tracker

Deploy extracted folder from GitHub to Railway. Add a Railway Volume mounted at /data and environment variable DATA_DIR=/data. Set RESULTS_API_URL if your API differs from the default. POLL_MS default is 3000 (minimum 5000 in code).

Backend stays active while your phone/browser is offline. It runs the original page's 3-result majority BIG/SMALL logic and random opposite number selection, then marks each settled round: exact predicted number = JACKPOT, matching predicted size = WIN, otherwise LOSS. Dashboard reconnects to view server-side history.

Note: game outcomes are random; this is tracking/prediction logic, not a guaranteed win system. Confirm API usage/availability and response structure.

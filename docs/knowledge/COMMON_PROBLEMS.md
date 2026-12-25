# Common Problems

## GitHub connector permissions
If repository writes fail with HTTP 403, verify the connected GitHub account and repository access. Do not create a replacement GitHub App or request personal access tokens as a workaround.

## Empty repository bootstrap
A new empty GitHub repository needs an initial commit before branch creation is available through the current connector workflow.

## Dependency hygiene
Do not commit `node_modules`. Use `npm ci` from the committed lockfile.

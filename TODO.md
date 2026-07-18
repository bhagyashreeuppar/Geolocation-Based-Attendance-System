# TODO

## Implement role dropdown + RBAC leave/attendance behavior
- [ ] Update `public/register.html` to replace the Department input with a dropdown having 3 options: Employee, Manager, Admin.
- [ ] Update `public/script/auth.js` to send selected role to `/api/auth/register`.
- [ ] Update backend `routes/auth.js` to accept role and save it in `Employee` model.
- [ ] Update backend leave approval/rejection and pending-history endpoints so:
  - [ ] Manager/Admin can approve/reject leaves
  - [ ] Manager sees pending requests from all employees (no managerId filtering)
  - [ ] Approve/reject changes reflect in employee leave history automatically via status update.
- [ ] Update backend leave apply logic to set `leave.managerId` consistently (or remove managerId dependency).
- [ ] Update backend `routes/leave.js` history endpoint for Managers/Admin to see appropriate histories.
- [ ] Update any frontend assumptions if needed (e.g., roles used in `leave.html`/`leave.js`).

## Testing
- [ ] Run server and manually test flows for all 3 roles.


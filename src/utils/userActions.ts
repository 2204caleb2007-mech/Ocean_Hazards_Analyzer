import type { UserResponse } from '../types/schemas';

export const recordUserAction = (user: UserResponse | null, action: string, isReport: boolean = false) => {
    if (!user) return;

    try {
        const users = JSON.parse(localStorage.getItem('mock_users') || '[]');
        const userIndex = users.findIndex((u: any) => u.email === user.email);

        if (userIndex !== -1) {
            if (!users[userIndex].recentActions) {
                users[userIndex].recentActions = [];
            }
            users[userIndex].recentActions.unshift(action);
            users[userIndex].recentActions = users[userIndex].recentActions.slice(0, 5); // Keep top 5

            if (isReport) {
                users[userIndex].reportsSubmitted = (users[userIndex].reportsSubmitted || 0) + 1;
            }

            // Check admin override for email
            if (user.email === '2204caleb2007@gmail.com' && users[userIndex].role !== 'admin') {
                users[userIndex].role = 'admin';
            }

            localStorage.setItem('mock_users', JSON.stringify(users));
        } else {
            users.push({
                email: user.email,
                full_name: user.full_name || 'User',
                role: user.email === '2204caleb2007@gmail.com' ? 'admin' : (user.role || 'public'),
                reportsSubmitted: isReport ? 1 : 0,
                recentActions: [action]
            });
            localStorage.setItem('mock_users', JSON.stringify(users));
        }
    } catch (e) {
        console.error("Error recording user action", e);
    }
};

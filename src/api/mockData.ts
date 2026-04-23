import { AutomationAction } from '../types/workflow';

export const MOCK_AUTOMATIONS: AutomationAction[] = [
  {
    id: 'send_email',
    label: 'Send Email',
    params: ['to', 'subject', 'body'],
  },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    params: ['template', 'recipient', 'format'],
  },
  {
    id: 'send_slack',
    label: 'Send Slack Notification',
    params: ['channel', 'message'],
  },
  {
    id: 'create_ticket',
    label: 'Create JIRA Ticket',
    params: ['project', 'summary', 'assignee'],
  },
  {
    id: 'update_hris',
    label: 'Update HRIS Record',
    params: ['employeeId', 'field', 'value'],
  },
  {
    id: 'schedule_meeting',
    label: 'Schedule Calendar Meeting',
    params: ['attendees', 'title', 'duration'],
  },
  {
    id: 'run_background_check',
    label: 'Run Background Check',
    params: ['candidateId', 'checkType'],
  },
  {
    id: 'provision_access',
    label: 'Provision System Access',
    params: ['userId', 'systems', 'role'],
  },
];

export const APPROVER_ROLES = [
  'Manager',
  'HRBP',
  'Director',
  'VP',
  'Finance Lead',
  'Legal',
  'IT Admin',
  'Compliance Officer',
];

export type ReminderLead = 0 | 5 | 10 | 15 | 30 | 60 | 1440;
export interface NotificationRule { id:string; label:string; leadMinutes:ReminderLead; enabled:boolean; soundId:string; repeatUntilDone:boolean; }
export interface ScheduledNotification { id:string; taskId:string; fireAt:string; ruleId:string; delivered:boolean; }

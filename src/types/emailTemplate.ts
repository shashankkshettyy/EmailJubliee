export interface RewardOptionDto {
  id: number;
  label: string;
  displayOrder: number;
}

export interface EmailTemplateDto {
  id: number;
  templateType: string;
  name: string;
  subject: string;
  body: string;
  isActive: boolean;
  hasBackground: boolean;   
  createdAt: string;
  updatedAt?: string;
  rewardOptions: RewardOptionDto[];
}

export interface CreateRewardOptionDto {
  label: string;
  displayOrder: number;
}

export interface CreateEmailTemplateDto {
  templateType: string;
  name: string;
  subject: string;
  body: string;
  rewardOptions: CreateRewardOptionDto[];
}

export interface UpdateEmailTemplateDto {
  templateType: string;
  name: string;
  subject: string;
  body: string;
  isActive: boolean;
  rewardOptions: CreateRewardOptionDto[];
}

export interface EmployeePreviewData {
  name: string;
  years: number;
  department: string;
  companyName: string;
}
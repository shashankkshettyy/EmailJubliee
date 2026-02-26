// src/api/emailTemplateApi.ts
import axios from "axios";
import type {
  CreateEmailTemplateDto,
  EmailTemplateDto,
  UpdateEmailTemplateDto,
} from "../types/emailTemplate";

const BASE_URL = "http://localhost:5256/api/emailtemplate";

export const getAllTemplates = () =>
  axios.get<EmailTemplateDto[]>(BASE_URL);

export const getTemplateById = (id: number) =>
  axios.get<EmailTemplateDto>(`${BASE_URL}/${id}`);

export const createTemplate = (data: CreateEmailTemplateDto) =>
  axios.post<EmailTemplateDto>(BASE_URL, data);

export const updateTemplate = (id: number, data: UpdateEmailTemplateDto) =>
  axios.put<EmailTemplateDto>(`${BASE_URL}/${id}`, data);

export const deleteTemplate = (id: number) =>
  axios.delete(`${BASE_URL}/${id}`);
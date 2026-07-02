import { Request, Response, NextFunction } from 'express';
import * as fieldService from './field.service';
import { sendSuccess } from '../../shared/helpers/response';
import { HttpStatus } from '../../shared/constants/httpStatus';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const complexId = req.query.complexId ? parseInt(String(req.query.complexId), 10) : undefined;
    const fields = await fieldService.listFields(complexId);
    sendSuccess(res, fields);
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const field = await fieldService.getFieldById(id);
    sendSuccess(res, field);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const complexId = parseInt(String(req.params.complexId), 10);
    const field = await fieldService.createField(complexId, req.body);
    sendSuccess(res, field, 'Field created', HttpStatus.CREATED);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const field = await fieldService.updateField(id, req.body);
    sendSuccess(res, field, 'Field updated');
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    await fieldService.deleteField(id);
    sendSuccess(res, null, 'Field deleted');
  } catch (error) {
    next(error);
  }
}

export async function setPricing(req: Request, res: Response, next: NextFunction) {
  try {
    const fieldId = parseInt(String(req.params.id), 10);
    const rules = await fieldService.setPricingRules(fieldId, req.body.rules);
    sendSuccess(res, rules, 'Pricing rules updated');
  } catch (error) {
    next(error);
  }
}

export async function getPricing(req: Request, res: Response, next: NextFunction) {
  try {
    const fieldId = parseInt(String(req.params.id), 10);
    const rules = await fieldService.getPricingRules(fieldId);
    sendSuccess(res, rules);
  } catch (error) {
    next(error);
  }
}

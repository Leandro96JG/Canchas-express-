import { Request, Response, NextFunction } from 'express';
import * as sportService from './sport.service';
import { sendSuccess } from '../../shared/helpers/response';
import { HttpStatus } from '../../shared/constants/httpStatus';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const sports = await sportService.listSports();
    sendSuccess(res, sports);
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const sport = await sportService.getSportById(id);
    sendSuccess(res, sport);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const sport = await sportService.createSport(req.body.name);
    sendSuccess(res, sport, 'Sport created', HttpStatus.CREATED);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const sport = await sportService.updateSport(id, req.body.name);
    sendSuccess(res, sport, 'Sport updated');
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    await sportService.deleteSport(id);
    sendSuccess(res, null, 'Sport deleted');
  } catch (error) {
    next(error);
  }
}

export async function createFieldType(req: Request, res: Response, next: NextFunction) {
  try {
    const sportId = parseInt(String(req.params.sportId), 10);
    const fieldType = await sportService.createFieldType(sportId, req.body.name);
    sendSuccess(res, fieldType, 'Field type created', HttpStatus.CREATED);
  } catch (error) {
    next(error);
  }
}

export async function updateFieldType(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const fieldType = await sportService.updateFieldType(id, req.body.name);
    sendSuccess(res, fieldType, 'Field type updated');
  } catch (error) {
    next(error);
  }
}

export async function removeFieldType(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    await sportService.deleteFieldType(id);
    sendSuccess(res, null, 'Field type deleted');
  } catch (error) {
    next(error);
  }
}

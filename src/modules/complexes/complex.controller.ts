import { Request, Response, NextFunction } from 'express';
import * as complexService from './complex.service';
import { sendSuccess } from '../../shared/helpers/response';
import { HttpStatus } from '../../shared/constants/httpStatus';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, ownerId } = req.query as any;
    const result = await complexService.listComplexes(page, limit, ownerId ? parseInt(String(ownerId), 10) : undefined);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const complex = await complexService.getComplexById(id);
    sendSuccess(res, complex);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const complex = await complexService.createComplex(req.body, req.user!.userId);
    sendSuccess(res, complex, 'Complex created', HttpStatus.CREATED);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const complex = await complexService.updateComplex(id, req.body);
    sendSuccess(res, complex, 'Complex updated');
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    await complexService.deleteComplex(id);
    sendSuccess(res, null, 'Complex deleted');
  } catch (error) {
    next(error);
  }
}

export async function setHours(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const hours = await complexService.setBusinessHours(id, req.body.hours);
    sendSuccess(res, hours, 'Business hours updated');
  } catch (error) {
    next(error);
  }
}

export async function getHours(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const hours = await complexService.getBusinessHours(id);
    sendSuccess(res, hours);
  } catch (error) {
    next(error);
  }
}

export async function addException(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const exception = await complexService.addScheduleException(id, req.body);
    sendSuccess(res, exception, 'Exception added', HttpStatus.CREATED);
  } catch (error) {
    next(error);
  }
}

export async function getExceptions(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const exceptions = await complexService.getScheduleExceptions(id);
    sendSuccess(res, exceptions);
  } catch (error) {
    next(error);
  }
}

export async function removeException(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.exceptionId), 10);
    await complexService.deleteScheduleException(id);
    sendSuccess(res, null, 'Exception deleted');
  } catch (error) {
    next(error);
  }
}

export async function setAmenities(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    await complexService.setAmenities(id, req.body.amenityIds);
    sendSuccess(res, null, 'Amenities updated');
  } catch (error) {
    next(error);
  }
}

export async function addEmployee(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id), 10);
    const { userId, complexRole } = req.body;
    const employee = await complexService.addEmployee(id, userId, complexRole);
    sendSuccess(res, employee, 'Employee added', HttpStatus.CREATED);
  } catch (error) {
    next(error);
  }
}

export async function removeEmployee(req: Request, res: Response, next: NextFunction) {
  try {
    const complexId = parseInt(String(req.params.id), 10);
    const userId = parseInt(String(req.params.userId), 10);
    await complexService.removeEmployee(complexId, userId);
    sendSuccess(res, null, 'Employee removed');
  } catch (error) {
    next(error);
  }
}

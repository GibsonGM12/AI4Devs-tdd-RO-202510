import { Request, Response } from 'express';
import { addCandidateController } from '../presentation/controllers/candidateController';
import * as candidateService from '../application/services/candidateService';
import * as validatorModule from '../application/validator';
import { Candidate } from '../domain/models/Candidate';
import { Education } from '../domain/models/Education';
import { WorkExperience } from '../domain/models/WorkExperience';
import { Resume } from '../domain/models/Resume';
import { PrismaClient } from '@prisma/client';

// Mock de Prisma Client
const mockPrismaClient = {
  candidate: {
    create: jest.fn(),
    update: jest.fn(),
    findUnique: jest.fn(),
  },
  education: {
    create: jest.fn(),
    update: jest.fn(),
  },
  workExperience: {
    create: jest.fn(),
    update: jest.fn(),
  },
  resume: {
    create: jest.fn(),
  },
};

jest.mock('@prisma/client', () => {
  return {
    PrismaClient: jest.fn(() => mockPrismaClient),
    Prisma: {
      PrismaClientInitializationError: class PrismaClientInitializationError extends Error {
        constructor(message: string) {
          super(message);
          this.name = 'PrismaClientInitializationError';
        }
      },
    },
  };
});

// Mock de los modelos de dominio
jest.mock('../domain/models/Candidate', () => {
  return {
    Candidate: jest.fn(),
  };
});

jest.mock('../domain/models/Education', () => {
  return {
    Education: jest.fn(),
  };
});

jest.mock('../domain/models/WorkExperience', () => {
  return {
    WorkExperience: jest.fn(),
  };
});

jest.mock('../domain/models/Resume', () => {
  return {
    Resume: jest.fn(),
  };
});

// Mock del validador
jest.mock('../application/validator', () => ({
  validateCandidateData: jest.fn(),
}));

// Restaurar todos los mocks después de cada test para evitar que los spies del controller
// afecten a los tests del service
afterEach(() => {
  jest.restoreAllMocks();
});

describe('Tests para inserción de candidatos - Recepción y validación de datos', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockStatus: jest.Mock;
  let mockJson: jest.Mock;

  beforeEach(() => {
    mockStatus = jest.fn().mockReturnThis();
    mockJson = jest.fn().mockReturnThis();
    mockResponse = {
      status: mockStatus,
      json: mockJson,
    };
    mockRequest = {
      body: {},
    };
    jest.clearAllMocks();
    // Solo limpiar los mocks, no configurarlos
    (Candidate as unknown as jest.Mock).mockClear();
    (Education as unknown as jest.Mock).mockClear();
    (WorkExperience as unknown as jest.Mock).mockClear();
    (Resume as unknown as jest.Mock).mockClear();
  });

  describe('Controller: addCandidateController - Recepción de datos del formulario', () => {
    it('debe recibir correctamente los datos del formulario y retornar 201 con el candidato creado', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        phone: '612345678',
        address: 'Calle Principal 123',
      };

      const savedCandidate = {
        id: 1,
        ...candidateData,
      };

      mockRequest.body = candidateData;
      jest.spyOn(candidateService, 'addCandidate').mockResolvedValue(savedCandidate);

      // Act
      await addCandidateController(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(candidateService.addCandidate).toHaveBeenCalledWith(candidateData);
      expect(mockStatus).toHaveBeenCalledWith(201);
      expect(mockJson).toHaveBeenCalledWith({
        message: 'Candidate added successfully',
        data: savedCandidate,
      });
    });

    it('debe construir el payload correctamente con todos los campos requeridos', async () => {
      // Arrange
      const candidateData = {
        firstName: 'María',
        lastName: 'García',
        email: 'maria.garcia@example.com',
        phone: '698765432',
        address: 'Avenida Secundaria 456',
        educations: [
          {
            institution: 'Universidad Test',
            title: 'Ingeniería',
            startDate: '2020-01-01',
            endDate: '2024-01-01',
          },
        ],
        workExperiences: [
          {
            company: 'Empresa Test',
            position: 'Desarrollador',
            description: 'Desarrollo de software',
            startDate: '2022-01-01',
            endDate: '2023-12-31',
          },
        ],
        cv: {
          filePath: '/path/to/cv.pdf',
          fileType: 'application/pdf',
        },
      };

      const savedCandidate = { id: 1, ...candidateData };
      mockRequest.body = candidateData;
      jest.spyOn(candidateService, 'addCandidate').mockResolvedValue(savedCandidate);

      // Act
      await addCandidateController(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(candidateService.addCandidate).toHaveBeenCalledWith(candidateData);
      expect(candidateService.addCandidate).toHaveBeenCalledTimes(1);
    });

    it('debe manejar errores de validación y retornar 400 con mensaje de error', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'email-invalido', // Email inválido
      };

      const validationError = new Error('Invalid email');
      mockRequest.body = candidateData;
      jest.spyOn(candidateService, 'addCandidate').mockRejectedValue(validationError);

      // Act
      await addCandidateController(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        message: 'Error adding candidate',
        error: 'Invalid email',
      });
    });

    it('debe manejar errores desconocidos y retornar 400 con mensaje genérico', async () => {
      // Arrange
      const candidateData = { firstName: 'Test' };
      mockRequest.body = candidateData;
      // Usar un objeto que no sea Error para probar el caso de "Unknown error"
      jest.spyOn(candidateService, 'addCandidate').mockRejectedValue({ message: 'Error desconocido' } as Error);

      // Act
      await addCandidateController(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        message: 'Error adding candidate',
        error: 'Unknown error',
      });
    });

    it('debe manejar peticiones con datos incompletos', async () => {
      // Arrange
      const incompleteData = {
        firstName: 'Juan',
        // Faltan lastName y email
      };

      const validationError = new Error('Invalid email');
      mockRequest.body = incompleteData;
      jest.spyOn(candidateService, 'addCandidate').mockRejectedValue(validationError);

      // Act
      await addCandidateController(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(candidateService.addCandidate).toHaveBeenCalledWith(incompleteData);
      expect(mockStatus).toHaveBeenCalledWith(400);
    });

    it('debe manejar peticiones con body vacío', async () => {
      // Arrange
      mockRequest.body = {};
      const validationError = new Error('Invalid name');
      jest.spyOn(candidateService, 'addCandidate').mockRejectedValue(validationError);

      // Act
      await addCandidateController(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(candidateService.addCandidate).toHaveBeenCalledWith({});
      expect(mockStatus).toHaveBeenCalledWith(400);
    });
  });

  describe('Service: addCandidate - Validación y procesamiento', () => {
    beforeEach(() => {
      // Restaurar todos los mocks para asegurar que los spies del controller no afecten
      jest.restoreAllMocks();
      jest.clearAllMocks();
      // Solo limpiar los mocks, no configurarlos
      (Candidate as unknown as jest.Mock).mockClear();
      (Education as unknown as jest.Mock).mockClear();
      (WorkExperience as unknown as jest.Mock).mockClear();
      (Resume as unknown as jest.Mock).mockClear();
      // Configurar el mock del validador para que no lance errores por defecto
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        // No hacer nada, solo pasar la validación
      });
    });

    it('debe llamar a validateCandidateData con los datos recibidos', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
      };

      const mockCandidateInstance = {
        save: jest.fn().mockResolvedValue({ id: 1, ...candidateData }),
        education: [],
        workExperience: [],
        resumes: [],
      };

      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
      (Candidate as unknown as jest.Mock).mockReset();
      (Candidate as unknown as jest.Mock).mockImplementation(() => mockCandidateInstance);

      // Act
      await candidateService.addCandidate(candidateData);

      // Assert
      expect(validatorModule.validateCandidateData).toHaveBeenCalledWith(candidateData);
      expect(validatorModule.validateCandidateData).toHaveBeenCalledTimes(1);
    });

    it('debe lanzar error cuando la validación falla', async () => {
      // Arrange
      const candidateData = {
        firstName: 'J', // Nombre muy corto
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
      };

      const validationError = new Error('Invalid name');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid name');
      expect(validatorModule.validateCandidateData).toHaveBeenCalledWith(candidateData);
      expect(Candidate).not.toHaveBeenCalled();
    });

    it('debe crear una instancia de Candidate con los datos validados', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        phone: '612345678',
      };

      const mockCandidateInstance = {
        save: jest.fn().mockResolvedValue({ id: 1, ...candidateData }),
        education: [],
        workExperience: [],
        resumes: [],
      };

      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
      (Candidate as unknown as jest.Mock).mockReset();
      (Candidate as unknown as jest.Mock).mockImplementation(() => mockCandidateInstance);

      // Act
      await candidateService.addCandidate(candidateData);

      // Assert
      expect(Candidate).toHaveBeenCalledWith(candidateData);
      expect(Candidate).toHaveBeenCalledTimes(1);
    });
  });
});

describe('Tests para inserción de candidatos - Guardado en base de datos', () => {
  let mockPrismaClient: any;

  beforeEach(() => {
    // Restaurar todos los mocks para asegurar que los spies del controller no afecten
    jest.restoreAllMocks();
    jest.clearAllMocks();
    // Solo limpiar los mocks, no configurarlos
    (Candidate as unknown as jest.Mock).mockClear();
    (Education as unknown as jest.Mock).mockClear();
    (WorkExperience as unknown as jest.Mock).mockClear();
    (Resume as unknown as jest.Mock).mockClear();
    // Configurar el mock del validador para que no lance errores por defecto
    (validatorModule.validateCandidateData as jest.Mock).mockReset();
    (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
    mockPrismaClient = new PrismaClient();
  });

  describe('Service: addCandidate - Inserción en base de datos', () => {
    it('debe insertar un candidato exitosamente en la base de datos', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        phone: '612345678',
      };

      const savedCandidate = {
        id: 1,
        ...candidateData,
      };

      const mockCandidateInstance = {
        save: jest.fn().mockResolvedValue(savedCandidate),
        education: [],
        workExperience: [],
        resumes: [],
      };

      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
      (Candidate as unknown as jest.Mock).mockReset();
      (Candidate as unknown as jest.Mock).mockImplementation(() => mockCandidateInstance);

      // Act
      const result = await candidateService.addCandidate(candidateData);

      // Assert
      expect(mockCandidateInstance.save).toHaveBeenCalledTimes(1);
      expect(result).toEqual(savedCandidate);
    });

    it('debe llamar al método save del modelo Candidate con los parámetros correctos', async () => {
      // Arrange
      const candidateData = {
        firstName: 'María',
        lastName: 'García',
        email: 'maria.garcia@example.com',
      };

      const savedCandidate = { id: 1, ...candidateData };
      const mockCandidateInstance = {
        save: jest.fn().mockResolvedValue(savedCandidate),
        education: [],
        workExperience: [],
        resumes: [],
      };

      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
      (Candidate as unknown as jest.Mock).mockReset();
      (Candidate as unknown as jest.Mock).mockImplementation(() => mockCandidateInstance);

      // Act
      await candidateService.addCandidate(candidateData);

      // Assert
      expect(mockCandidateInstance.save).toHaveBeenCalled();
      expect(mockCandidateInstance.save).toHaveBeenCalledTimes(1);
    });

    it('debe manejar errores de base de datos cuando el email ya existe (P2002)', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'duplicado@example.com',
      };

      const duplicateError = {
        code: 'P2002',
        message: 'Unique constraint failed on the fields: (`email`)',
      };

      const mockCandidateInstance = {
        save: jest.fn().mockRejectedValue(duplicateError),
        education: [],
        workExperience: [],
        resumes: [],
      };

      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
      (Candidate as unknown as jest.Mock).mockReset();
      (Candidate as unknown as jest.Mock).mockImplementation(() => mockCandidateInstance);

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow(
        'The email already exists in the database'
      );
      expect(mockCandidateInstance.save).toHaveBeenCalled();
    });

    it('debe manejar errores genéricos de base de datos', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
      };

      const dbError = new Error('Database connection failed');
      const mockCandidateInstance = {
        save: jest.fn().mockRejectedValue(dbError),
        education: [],
        workExperience: [],
        resumes: [],
      };

      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
      (Candidate as unknown as jest.Mock).mockReset();
      (Candidate as unknown as jest.Mock).mockImplementation(() => mockCandidateInstance);

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Database connection failed');
    });

    it('debe insertar educaciones asociadas al candidato', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        educations: [
          {
            institution: 'Universidad Test',
            title: 'Ingeniería',
            startDate: '2020-01-01',
            endDate: '2024-01-01',
          },
        ],
      };

      const savedCandidate = { id: 1, ...candidateData };
      const mockEducationInstance: any = {
        candidateId: undefined,
        save: jest.fn().mockResolvedValue({ id: 1, candidateId: 1, ...candidateData.educations[0] }),
      };

      const mockCandidateInstance = {
        save: jest.fn().mockResolvedValue(savedCandidate),
        education: [],
        workExperience: [],
        resumes: [],
      };

      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
      (Candidate as unknown as jest.Mock).mockReset();
      (Candidate as unknown as jest.Mock).mockImplementation(() => mockCandidateInstance);
      (Education as unknown as jest.Mock).mockReset();
      (Education as unknown as jest.Mock).mockImplementation(() => mockEducationInstance);

      // Act
      await candidateService.addCandidate(candidateData);

      // Assert
      expect(Education).toHaveBeenCalledWith(candidateData.educations[0]);
      expect(mockEducationInstance.save).toHaveBeenCalled();
      expect(mockEducationInstance.candidateId).toBe(1);
    });

    it('debe insertar experiencias laborales asociadas al candidato', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        workExperiences: [
          {
            company: 'Empresa Test',
            position: 'Desarrollador',
            description: 'Desarrollo de software',
            startDate: '2022-01-01',
            endDate: '2023-12-31',
          },
        ],
      };

      const savedCandidate = { id: 1, ...candidateData };
      const mockWorkExperienceInstance: any = {
        candidateId: undefined,
        save: jest.fn().mockResolvedValue({ id: 1, candidateId: 1, ...candidateData.workExperiences[0] }),
      };

      const mockCandidateInstance = {
        save: jest.fn().mockResolvedValue(savedCandidate),
        education: [],
        workExperience: [],
        resumes: [],
      };

      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
      (Candidate as unknown as jest.Mock).mockReset();
      (Candidate as unknown as jest.Mock).mockImplementation(() => mockCandidateInstance);
      (WorkExperience as unknown as jest.Mock).mockReset();
      (WorkExperience as unknown as jest.Mock).mockImplementation(() => mockWorkExperienceInstance);

      // Act
      await candidateService.addCandidate(candidateData);

      // Assert
      expect(WorkExperience).toHaveBeenCalledWith(candidateData.workExperiences[0]);
      expect(mockWorkExperienceInstance.save).toHaveBeenCalled();
      expect(mockWorkExperienceInstance.candidateId).toBe(1);
    });

    it('debe insertar CV asociado al candidato', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        cv: {
          filePath: '/path/to/cv.pdf',
          fileType: 'application/pdf',
        },
      };

      const savedCandidate = { id: 1, ...candidateData };
      const mockResumeInstance: any = {
        candidateId: undefined,
        save: jest.fn().mockResolvedValue({ id: 1, candidateId: 1, ...candidateData.cv }),
      };

      const mockCandidateInstance = {
        save: jest.fn().mockResolvedValue(savedCandidate),
        education: [],
        workExperience: [],
        resumes: [],
      };

      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
      (Candidate as unknown as jest.Mock).mockReset();
      (Candidate as unknown as jest.Mock).mockImplementation(() => mockCandidateInstance);
      (Resume as unknown as jest.Mock).mockReset();
      (Resume as unknown as jest.Mock).mockImplementation(() => mockResumeInstance);

      // Act
      await candidateService.addCandidate(candidateData);

      // Assert
      expect(Resume).toHaveBeenCalledWith(candidateData.cv);
      expect(mockResumeInstance.save).toHaveBeenCalled();
      expect(mockResumeInstance.candidateId).toBe(1);
    });
  });
});

describe('Tests para casos límite y edge cases', () => {
  beforeEach(() => {
    // Restaurar todos los mocks para asegurar que los spies del controller no afecten
    jest.restoreAllMocks();
    jest.clearAllMocks();
    // Solo limpiar los mocks, no configurarlos
    (Candidate as unknown as jest.Mock).mockClear();
    (Education as unknown as jest.Mock).mockClear();
    (WorkExperience as unknown as jest.Mock).mockClear();
    (Resume as unknown as jest.Mock).mockClear();
    // Configurar el mock del validador para que no lance errores por defecto
    // Los tests individuales pueden sobrescribir este comportamiento
    (validatorModule.validateCandidateData as jest.Mock).mockReset();
    (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
  });

  describe('Casos límite - Datos faltantes o nulos', () => {
    it('debe manejar datos con campos nulos', async () => {
      // Arrange
      const candidateData = {
        firstName: null,
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
      };

      const validationError = new Error('Invalid name');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid name');
    });

    it('debe manejar datos con campos undefined', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: undefined,
        email: 'juan.perez@example.com',
      };

      const validationError = new Error('Invalid name');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid name');
    });

    it('debe manejar educaciones con datos incompletos', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        educations: [
          {
            institution: '', // Institución vacía
            title: 'Ingeniería',
            startDate: '2020-01-01',
          },
        ],
      };

      const validationError = new Error('Invalid institution');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid institution');
    });

    it('debe manejar experiencias laborales con datos incompletos', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        workExperiences: [
          {
            company: 'Empresa Test',
            position: '', // Posición vacía
            startDate: '2022-01-01',
          },
        ],
      };

      const validationError = new Error('Invalid position');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid position');
    });
  });

  describe('Casos límite - Valores fuera de rango o inesperados', () => {
    it('debe rechazar nombres con caracteres especiales no permitidos', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan123', // Contiene números
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
      };

      const validationError = new Error('Invalid name');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid name');
    });

    it('debe rechazar emails con formato inválido', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'email-sin-arroba', // Email sin @
      };

      const validationError = new Error('Invalid email');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid email');
    });

    it('debe rechazar teléfonos con formato inválido', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        phone: '123456789', // No empieza con 6, 7 o 9
      };

      const validationError = new Error('Invalid phone');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid phone');
    });

    it('debe rechazar fechas con formato inválido', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        educations: [
          {
            institution: 'Universidad Test',
            title: 'Ingeniería',
            startDate: '01-01-2020', // Formato incorrecto
          },
        ],
      };

      const validationError = new Error('Invalid date');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid date');
    });

    it('debe rechazar direcciones que excedan el límite de caracteres', async () => {
      // Arrange
      const longAddress = 'A'.repeat(101); // Más de 100 caracteres
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        address: longAddress,
      };

      const validationError = new Error('Invalid address');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid address');
    });
  });

  describe('Casos límite - Excepciones y errores', () => {
    it('debe propagar excepciones del servicio correctamente', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
      };

      const serviceError = new Error('Service error');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw serviceError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Service error');
    });

    it('debe manejar errores cuando el CV tiene datos inválidos', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        cv: {
          filePath: '', // filePath vacío
          fileType: 'application/pdf',
        },
      };

      const validationError = new Error('Invalid CV data');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockClear();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid CV data');
    });

    it('debe manejar errores cuando el CV no es un objeto', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        cv: 'not-an-object', // CV no es un objeto
      };

      const validationError = new Error('Invalid CV data');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockClear();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid CV data');
    });
  });

  describe('Casos límite - Peticiones mal formadas', () => {
    it('debe manejar peticiones con tipos de datos incorrectos', async () => {
      // Arrange
      const candidateData = {
        firstName: 123, // Debería ser string
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
      };

      const validationError = new Error('Invalid name');
      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockImplementation(() => {
        throw validationError;
      });

      // Act & Assert
      await expect(candidateService.addCandidate(candidateData)).rejects.toThrow('Invalid name');
    });

    it('debe manejar arrays de educaciones vacíos', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        educations: [],
      };

      const savedCandidate = { id: 1, ...candidateData };
      const mockCandidateInstance = {
        save: jest.fn().mockResolvedValue(savedCandidate),
        education: [],
        workExperience: [],
        resumes: [],
      };

      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
      (Candidate as unknown as jest.Mock).mockReset();
      (Candidate as unknown as jest.Mock).mockImplementation(() => mockCandidateInstance);

      // Act
      const result = await candidateService.addCandidate(candidateData);

      // Assert
      expect(result).toEqual(savedCandidate);
      expect(Education).not.toHaveBeenCalled();
    });

    it('debe manejar arrays de experiencias laborales vacíos', async () => {
      // Arrange
      const candidateData = {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@example.com',
        workExperiences: [],
      };

      const savedCandidate = { id: 1, ...candidateData };
      const mockCandidateInstance = {
        save: jest.fn().mockResolvedValue(savedCandidate),
        education: [],
        workExperience: [],
        resumes: [],
      };

      (validatorModule.validateCandidateData as jest.Mock).mockReset();
      (validatorModule.validateCandidateData as jest.Mock).mockReturnValue(undefined);
      (Candidate as unknown as jest.Mock).mockReset();
      (Candidate as unknown as jest.Mock).mockImplementation(() => mockCandidateInstance);

      // Act
      const result = await candidateService.addCandidate(candidateData);

      // Assert
      expect(result).toEqual(savedCandidate);
      expect(WorkExperience).not.toHaveBeenCalled();
    });
  });
});


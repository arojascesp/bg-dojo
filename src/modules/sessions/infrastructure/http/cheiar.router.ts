import { Router } from 'express';
import { Discipline } from '../../../disciplines/domain/discipline.entity.js';
import { DisciplineRepositoryImpl } from '../../../disciplines/infrastructure/persistence/discipline.repository.impl.js';
import { pool } from '../../../../shared/infrastructure/database/db.client.js';

const disciplineRepo = new DisciplineRepositoryImpl(pool);

const cheiarRouter = Router();

cheiarRouter.post('/discipline', async (req, res) => {
	const bjj = Discipline.create({
		name: 'Brazilian Jiu-Jitsu',
		description: 'Arte marcial enfocada en agarres y combate en el suelo.'
	});
	const muayThai = Discipline.create({
		name: 'Muay Thai',
		description: 'El arte de las ocho extremidades. Golpes, codos, rodillas y patadas.'
	});
	const mma = Discipline.create({
		name: 'MMA',
		description: 'Artes Marciales Mixtas. Combate integral.'
	});

	await disciplineRepo.save(bjj);
	await disciplineRepo.save(muayThai);
	await disciplineRepo.save(mma);
	res.json({ message: 'Discipline created successfully' });
});

export { cheiarRouter };

import * as PjaxNavigate from './index';

const getGlobalObject = () =>
	typeof globalThis !== 'undefined'
		? globalThis
		: typeof window !== 'undefined'
			? window
			: self;

const GLOBAL_NAME = 'PJAX';

(
	getGlobalObject() as unknown as {
		[GLOBAL_NAME]: typeof PjaxNavigate;
	}
)[GLOBAL_NAME] = PjaxNavigate;

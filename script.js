const slide = document.querySelector('.slide');
const compounds = [...document.querySelectorAll('.compound-box')];
const arrows = [...document.querySelectorAll('.arrow')];
const reactions = [
	['Glucose', 'Hexokinase', 'ATP is invested to trap glucose as glucose-6-phosphate.'],
	['Glucose-6-Phosphate', 'Phosphoglucose isomerase', 'The aldose rearranges into the ketose fructose-6-phosphate.'],
	['Fructose-6-Phosphate', 'Phosphofructokinase-1', 'A second ATP investment creates the committed intermediate.'],
	['Fructose-1,6-Bisphosphate', 'Aldolase', 'The six-carbon sugar is split into two three-carbon fragments.'],
	['Dihydroxyacetone phosphate', 'Triosephosphate isomerase', 'DHAP is rapidly isomerized into the pathway-ready GAP form.'],
	['Glyceraldehyde-3-Phosphate', 'Glyceraldehyde-3-phosphate dehydrogenase', 'Oxidation captures reducing power as NADH.'],
	['1,3-Bisphosphoglycerate', 'Phosphoglycerate kinase', 'Substrate-level phosphorylation produces ATP.'],
	['3-Phosphoglycerate', 'Phosphoglycerate mutase', 'The phosphate group shifts to the second carbon.'],
	['2-Phosphoglycerate', 'Enolase', 'Water is removed to create the high-energy PEP intermediate.'],
	['Phosphoenolpyruvate', 'Pyruvate kinase', 'A final substrate-level phosphorylation yields pyruvate.']
];
let activeIndex = 0;
let autoplayTimer;
let quizMode = false;
const reactionByCompound = new Map([
	['Glucose', 0],
	['Glucose-6-Phosphate', 1],
	['Fructose-6-Phosphate', 2],
	['Fructose-1,6-Bisphosphate', 3],
	['Dihydroxyacetone phosphate', 4],
	['Glyceraldehyde-3-Phosphate', 5],
	['1,3-Bisphosphoglycerate', 6],
	['3-Phosphoglycerate', 7],
	['2-Phosphoglycerate', 8],
	['Phosphoenolpyruvate', 9],
	['Pyruvate', 9]
]);

function updateScale() {
	const scale = Math.min(1, Math.max(.42, window.innerWidth / 1600));
	slide.style.setProperty('--slide-scale', scale);
	document.body.style.height = `${900 * scale}px`;
}

function showInspector(index, element) {
	activeIndex = Math.max(0, Math.min(index, reactions.length - 1));
	document.querySelectorAll('.is-selected').forEach((item) => item.classList.remove('is-selected'));
	element.classList.add('is-selected');
	const reaction = reactions[activeIndex] || reactions[0];
	const title = element.matches('.compound-box') ? element.querySelector('h2').innerText.replace(/\s+/g, ' ').trim() : reaction[0];
	let inspector = document.querySelector('.inspector');
	if (!inspector) {
		inspector = document.createElement('aside');
		inspector.className = 'inspector';
		slide.append(inspector);
	}
	inspector.innerHTML = `<button type="button" aria-label="Close reaction details">&times;</button><div class="inspector-label">Reaction ${activeIndex + 1} / 10</div><h3>${title}</h3><p class="inspector-enzyme ${quizMode ? 'is-hidden' : ''}"><strong>${reaction[1]}</strong><br>${reaction[2]}</p>${quizMode ? '<button class="reveal-answer" type="button">REVEAL ENZYME</button>' : ''}`;
	inspector.querySelector('button[aria-label="Close reaction details"]').addEventListener('click', () => {
		if (inspector.querySelector('.reveal-answer')) {
			inspector.querySelector('.inspector-enzyme').classList.remove('is-hidden');
			inspector.querySelector('.reveal-answer').remove();
			return;
		}
		inspector.remove();
		document.querySelectorAll('.is-selected').forEach((item) => item.classList.remove('is-selected'));
	});
	inspector.querySelector('.reveal-answer')?.addEventListener('click', (event) => {
		inspector.querySelector('.inspector-enzyme').classList.remove('is-hidden');
		event.currentTarget.remove();
	});
	updateNavigator();
}

compounds.forEach((compound, index) => {
	compound.tabIndex = 0;
	const compoundName = compound.querySelector('h2').innerText.replace(/\s+/g, ' ').trim();
	const reactionIndex = reactionByCompound.get(compoundName) ?? Math.min(index, reactions.length - 1);
	compound.addEventListener('click', () => showInspector(reactionIndex, compound));
	compound.addEventListener('keydown', (event) => {
		if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showInspector(reactionIndex, compound); }
	});
});

arrows.forEach((arrow, index) => {
	arrow.tabIndex = 0;
	const stepNumber = Number(arrow.querySelector('span').innerText.replace(/\D/g, '')) - 1;
	arrow.addEventListener('click', () => showInspector(stepNumber, arrow));
	arrow.addEventListener('keydown', (event) => {
		if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showInspector(stepNumber, arrow); }
	});
});

const focusToggle = document.createElement('button');
focusToggle.className = 'focus-toggle';
focusToggle.type = 'button';
focusToggle.textContent = 'FOCUS PATH';
focusToggle.setAttribute('aria-pressed', 'false');
focusToggle.addEventListener('click', () => {
	const active = slide.classList.toggle('focus-mode');
	focusToggle.setAttribute('aria-pressed', String(active));
	focusToggle.textContent = active ? 'SHOW ALL' : 'FOCUS PATH';
});
slide.append(focusToggle);

const navigator = document.createElement('div');
navigator.className = 'interaction-dock';
navigator.innerHTML = '<div class="dock-heading"><span>PATHWAY CONTROL</span><output>1 / 10</output></div><div class="progress-track"><i></i></div><div class="dock-actions"><button type="button" data-action="previous" aria-label="Previous reaction">&#8592;</button><button type="button" data-action="play" aria-label="Play pathway">&#9654;</button><button type="button" data-action="next" aria-label="Next reaction">&#8594;</button><button type="button" data-action="quiz" aria-pressed="false">QUIZ</button></div>';
slide.append(navigator);

function updateNavigator() {
	navigator.querySelector('output').textContent = `${activeIndex + 1} / 10`;
	navigator.querySelector('.progress-track i').style.width = `${((activeIndex + 1) / reactions.length) * 100}%`;
}

function findStageElement(index) {
	const arrow = arrows.find((item) => Number(item.querySelector('span').innerText.replace(/\D/g, '')) - 1 === index);
	if (arrow) return arrow;
	const name = reactions[index][0];
	return compounds.find((item) => item.querySelector('h2').innerText.replace(/\s+/g, ' ').trim() === name) || compounds[0];
}

function goToStage(index) {
	const nextIndex = (index + reactions.length) % reactions.length;
	showInspector(nextIndex, findStageElement(nextIndex));
}

navigator.addEventListener('click', (event) => {
	const action = event.target.dataset.action;
	if (action === 'previous') goToStage(activeIndex - 1);
	if (action === 'next') goToStage(activeIndex + 1);
	if (action === 'play') {
		if (autoplayTimer) {
			clearInterval(autoplayTimer);
			autoplayTimer = undefined;
			event.target.textContent = '▶';
		} else {
			goToStage(activeIndex);
			autoplayTimer = setInterval(() => goToStage(activeIndex + 1), 2600);
			event.target.textContent = '||';
		}
	}
	if (action === 'quiz') {
		quizMode = !quizMode;
		event.target.setAttribute('aria-pressed', String(quizMode));
		event.target.textContent = quizMode ? 'QUIZ ON' : 'QUIZ';
		goToStage(activeIndex);
	}
});

document.addEventListener('keydown', (event) => {
	if (event.target.matches('input, textarea, button')) return;
	if (event.key === 'ArrowRight' || event.key === 'ArrowDown') goToStage(activeIndex + 1);
	if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') goToStage(activeIndex - 1);
	if (event.key.toLowerCase() === 'p') navigator.querySelector('[data-action="play"]').click();
	if (event.key.toLowerCase() === 'q') navigator.querySelector('[data-action="quiz"]').click();
});

updateNavigator();
window.addEventListener('resize', updateScale);
updateScale();

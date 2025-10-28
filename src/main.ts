import { User } from './types';

const API_URL = 'https://jsonplaceholder.typicode.com/users';
const userList = document.getElementById('userList')!;
const filterInput = document.getElementById('filterInput') as HTMLInputElement;
const sortButton = document.getElementById('sortButton')!;
const totalUsersCountElement = document.getElementById('totalUsersCount') as HTMLElement;
const favoritesCountElement = document.getElementById('favoritesCount') as HTMLElement;
const totalProfilesCountElement = document.getElementById('totalProfilesCount') as HTMLElement;



let users: User[] = [];
let ascending = true;

const gradientsArrayCorporate = [
    ['#8a2be2', '#ff007f'],
    ['#ff8c00', '#ff4500'],
    ['#00c853', '#009688'],
    ['#4a148c', '#00b0ff'],
    ['#00aaff', '#006064']
];


const stringToNumericHash = (str: string): number => {
    const hash = [...str].reduce((acc: number, char: string) => {
        const code = char.charCodeAt(0);
        const newHash = ((acc << 5) - acc) + code;
        return newHash | 0;
    }, 0);

    return Math.abs(hash);
}

const getGradientFromName = (name: string): string => {
    if (!name || typeof name !== 'string') {
        return 'linear-gradient(to right, #ccc, #eee)';
    }
    const cleanName = name.toLowerCase().trim();
    const numHash = stringToNumericHash(cleanName);
    const totalGradients = gradientsArrayCorporate.length;
    const index = numHash % totalGradients;
    const colors = gradientsArrayCorporate[index] || ['#ccc', '#eee'];
    return `linear-gradient(to right, ${colors[0]}, ${colors[1]})`;
}

const getFavorites = (): number[] =>
    JSON.parse(localStorage.getItem('favorites') || '[]');

const toggleFavorite = (id: number) => {
    const favorites = getFavorites();
    const updated = favorites.includes(id)
        ? favorites.filter(fav => fav !== id)
        : [...favorites, id];
    localStorage.setItem('favorites', JSON.stringify(updated));
    renderUsers();
};

const highlightMatch = (text: string, query: string): string => {
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<span class="highlight">$1</span>');
};

const renderUsers = () => {
    const query = filterInput.value.toLowerCase();
    const favorites = getFavorites();
    userList.innerHTML = '';
    const fragment = document.createDocumentFragment();

    const filteredAndSortedUsers = users
        .filter(user => user.name.toLowerCase().includes(query))
        .sort((a, b) => {
            const lengthA = a.name.length;
            const lengthB = b.name.length;
            return ascending
                ? lengthA - lengthB
                : lengthB - lengthA;
        });
    if (totalUsersCountElement && favoritesCountElement && totalProfilesCountElement) {
        totalUsersCountElement.textContent = filteredAndSortedUsers.length.toString();
        favoritesCountElement.textContent = favorites.length.toString();
        totalProfilesCountElement.textContent = users.length.toString();
    }


    filteredAndSortedUsers
        .forEach(user => {
            const card = document.createElement('article');
            card.className = 'user-card';
            const avatarGradient = getGradientFromName(user.name);

            const initial = user.name.charAt(0).toUpperCase();
            card.style.setProperty('--gradient', avatarGradient);

            const nameHtml = query
                ? highlightMatch(user.name, query)
                : user.name;


            card.innerHTML = `
                <div class="card-header-content">
                   <div class="card-header-line"></div>
                    <div class="avatar" style="background: ${avatarGradient};">${initial}</div>
                    <div class="user-info">
                        <h2>${nameHtml}</h2>
                        <p>${user.address.city}</p>
                    </div>
                </div>
                <p>${user.email}</p>
                <div class="card-footer">
                    <div class="star" data-id="${user.id}">
                        ${favorites.includes(user.id) ? '★' : '☆'}
                    </div>
                    <a href="#" class="view-profile">
                        View Profile <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            `;

            fragment.appendChild(card);
        });

    userList.appendChild(fragment);

    document.querySelectorAll('.star').forEach(star =>
        star.addEventListener('click', () => {
            const id = Number((star as HTMLElement).dataset.id);
            toggleFavorite(id);
        })
    );

    if (users.length > 0 && filteredAndSortedUsers.length === 0) {
        userList.innerHTML = `<p class="loading-message">Користувачів за запитом "${filterInput.value}" не знайдено. 😔</p>`;
    }
};

const fetchUsers = async () => {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        users = await res.json();
        renderUsers();
    } catch (error) {
        console.error('Помилка завантаження користувачів:', error);
        userList.innerHTML = '<p class="loading-message" style="color: red;">Не вдалося завантажити дані користувачів. 😢</p>';
    }
};

filterInput.addEventListener('input', renderUsers);
sortButton.addEventListener('click', () => {
    ascending = !ascending;

    sortButton.innerHTML = ascending
        ? '<i class="fas fa-sort"></i> Sort by Length'
        : '<i class="fas fa-sort"></i> Sort by Length';

    renderUsers();
});

fetchUsers();
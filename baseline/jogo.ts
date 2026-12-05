class Jogador{
    private _id:number;
    private _nome:string;
    private _vida:number;
    private _forcaAtaque:number;

    constructor(id:number,nome:string,vida:number,forcaAtaque:number){
        this._id = id
        this._nome = nome
        this._vida = vida
        if ( this._vida < 0){
            this._vida = 0
            }
        if (this._vida > 100){
            this._vida = 100
            
        }
        this._forcaAtaque = forcaAtaque
        if (this._forcaAtaque <= 0 ){
            this._forcaAtaque = 1 
        }

    }
    public get id():number{
        return this._id
    }

    public get nome():string{
        return this._nome
    }
    
    public set nome(novoNome:string){
        if (this._nome !== novoNome){
            this._nome = novoNome
        }
            
    }

    public get vida():number{
        return this._vida
    }
    
    public get forcaAtaque():number{
        return this._forcaAtaque
    }

    public atacar(adversario:Jogador):void{
        adversario.receberDano(this._forcaAtaque)
    }

    public receberDano(valor:number):void{
        if (valor <= 0 ){
            return;
        }
        
        this._vida -= valor;

        if (this._vida < 0){
            this._vida = 0;
        }
        
    }
    public recuperarVida(valor:number):void{
        if (valor <= 0 ){
            return
        }

        this._vida += valor

        if (this._vida > 100){
            this._vida = 100;
        }
    }

    public estaVivo():boolean{
        return this._vida > 0
    }

        
}

class Guerreiro extends Jogador{
    private _bonusAtaque:number;
    
    constructor(id:number,nome:string,vida:number,forcaAtaque:number,bonusAtaque:number){
        super(id,nome,vida,forcaAtaque);
        this._bonusAtaque = bonusAtaque
        if(this._bonusAtaque < 0)
            this._bonusAtaque = 0
    }
    
    public get bonusAtaque():number{
        return this._bonusAtaque
    }

    public set bonusAtaque(novoBonus:number){
        if (novoBonus >= 0)
            this._bonusAtaque = novoBonus
    }

    public atacar(adversario:Jogador):void{
        super.atacar(adversario);
        adversario.receberDano(this.bonusAtaque);
    }
    
}

class Mago extends Jogador{
    private _mana:number;
    constructor(id:number,nome:string,vida:number,forcaAtaque:number,mana:number){
        super(id,nome,vida,forcaAtaque)
        this._mana = mana;
        if (this._mana < 0){
            this._mana = 0
        }
        if (this._mana > 100){
            this._mana = 100
        }

    }

    public get mana():number{
        return this._mana
    }

    public atacar(adversario:Jogador):void{
        if (this._mana >= 10){
            super.atacar(adversario)
            adversario.receberDano(this.forcaAtaque)
            this._mana -= 10
        }
        else{
            super.atacar(adversario)
        }
    }
    public recuperarMana(valor:number):void{
        if (valor <= 0){
            return
        }
        this._mana += valor

        if (this._mana >= 100){
            this._mana = 100
        }
    }
    
}

class Jogo{
    private _jogadores:Jogador[] = [];

    constructor(){
        this._jogadores = []
    }
    consultarPorId(id:number):Jogador | null{
        for (let j of this._jogadores){
            if (j.id == id){
                return j
            }
        }
        return null
    }
    adicionarJogador(jogador:Jogador):void{
        if(this.consultarPorId(jogador.id) != null){
            console.log("Id existente")
            return
        }
        this._jogadores.push(jogador)
        
    }

    public batalhar(idAtacante:number,idAlvo:number):void{
        const id_Atacante =this.consultarPorId(idAtacante)
        const id_Alvo = this.consultarPorId(idAlvo)
        if (id_Atacante === null || id_Alvo === null){
            return

        }
        if (!id_Atacante.estaVivo() || !id_Alvo.estaVivo()){
            return
        }
        if (idAtacante === idAlvo){
            return
        }
        id_Atacante.atacar(id_Alvo)
    }
    public listarVivos():Jogador[]{
        let vivos:Jogador[] = []
        for ( let j of this._jogadores){
            if ( j.estaVivo() == true){
                vivos.push(j)
            }
        
        }
        return vivos;

    }

    public recuperarMana(id:number,valor:number):void{
        const jogador  = this.consultarPorId(id)
        if(jogador instanceof Mago){
            jogador.recuperarMana(valor)
            
        }
    }
}

const jogo = new Jogo();

const comum = new Jogador(1, "Arqueiro", 100, 15);
const guerreiro = new Guerreiro(2, "Thorin", 100, 20, 10); 
const mago = new Mago(3, "Merlin", 80, 15, 15); 

console.log("--- 1. Cadastrando jogadores ---");
jogo.adicionarJogador(comum);
jogo.adicionarJogador(guerreiro);
jogo.adicionarJogador(mago);
jogo.adicionarJogador(new Jogador(1, "Clone", 100, 10)); 

console.log("\n--- 2. Batalhas (Polimorfismo e Mana) ---");

jogo.batalhar(3, 2);
console.log(`Vida Guerreiro: ${guerreiro.vida} | Mana Mago: ${mago.mana}`); 


jogo.batalhar(3, 2);
console.log(`Vida Guerreiro: ${guerreiro.vida} | Mana Mago: ${mago.mana}`); 


jogo.batalhar(2, 3);
console.log(`Vida Mago: ${mago.vida}`); // Esperado: 50

console.log("\n--- 3. Recuperar Mana ---");
jogo.recuperarMana(3, 20); 
jogo.recuperarMana(2, 20); 
console.log(`Mana Mago após recarga: ${mago.mana}`);

console.log("\n--- 4. Nocaute e Listar Vivos ---");
jogo.batalhar(2, 3); 
jogo.batalhar(2, 3); 
jogo.batalhar(3, 2);
console.log(`Vida Guerreiro após ataque de morto: ${guerreiro.vida}`); 
console.log("Vivos na partida:", jogo.listarVivos().map(j => j.nome));
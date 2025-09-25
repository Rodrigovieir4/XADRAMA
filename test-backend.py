#!/usr/bin/env python3
"""
Script para testar se o backend está funcionando
"""
import requests
import json

def test_backend():
    print("🔍 Testando backend...")
    
    # Testar endpoint raiz
    try:
        response = requests.get("http://localhost:8000/")
        print(f"✅ Endpoint raiz: {response.status_code} - {response.json()}")
    except Exception as e:
        print(f"❌ Erro no endpoint raiz: {e}")
        return False
    
    # Testar criação de jogo
    try:
        response = requests.post("http://localhost:8000/api/v1/game/create")
        print(f"✅ Criar jogo: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   Game ID: {data.get('gameId')}")
            print(f"   Peças: {len(data.get('pieces', []))}")
    except Exception as e:
        print(f"❌ Erro ao criar jogo: {e}")
        return False
    
    print("✅ Backend está funcionando!")
    return True

if __name__ == "__main__":
    test_backend()
